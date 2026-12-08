<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateSchedulePdfJob;
use App\Models\DutyLog;
use App\Models\ScheduleGroup;
use App\Models\ScheduleMember;
use App\Models\Student;
use App\Support\PiketinCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScheduleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $day = $request->query('day');
        $page = max(1, (int) $request->query('page', 1));

        if ($day && $day !== 'Semua' && ! in_array($day, ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], true)) {
            return response()->json(['message' => 'Hari tidak valid.'], 422);
        }

        $query = ScheduleMember::query()
            ->join('schedule_groups', 'schedule_groups.id', '=', 'schedule_members.schedule_group_id')
            ->join('students', 'students.id', '=', 'schedule_members.student_id')
            ->select(
                'schedule_members.id',
                'schedule_members.schedule_group_id',
                'schedule_members.student_id',
                'schedule_members.job',
                'schedule_groups.day',
                'schedule_groups.group_name',
                'schedule_groups.duty_time',
                'schedule_groups.status',
                'students.name as student_name',
                'students.absent_number'
            )
            ->orderByRaw(str_replace('day', 'schedule_groups.day', ScheduleGroup::DAY_ORDER_SQL))
            ->orderBy('students.absent_number');

        if ($day && $day !== 'Semua') {
            $query->where('schedule_groups.day', $day);
        }

        $paginator = $query->paginate(6, ['*'], 'page', $page);

        $rows = collect($paginator->items())->map(fn ($row) => [
            'id' => $row->id,
            'schedule_group_id' => $row->schedule_group_id,
            'day' => $row->day,
            'group_name' => $row->group_name,
            'duty_time' => substr($row->duty_time, 0, 5),
            'status' => $row->status,
            'student_id' => $row->student_id,
            'student_name' => $row->student_name,
            'absent_number' => $row->absent_number,
            'job' => $row->job,
        ])->values()->all();

        return response()->json([
            'data' => $rows,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function formMeta(Request $request): JsonResponse
    {
        $day = $request->query('day');

        $currentGroup = $day
            ? ScheduleGroup::where('day', $day)->with('members.student:id,absent_number,name')->first()
            : null;

        // Students not in any group, OR already in the currently edited day's group.
        $availableStudents = Student::query()
            ->where('status', 'Aktif')
            ->where(function ($q) use ($currentGroup) {
                $q->whereDoesntHave('scheduleMember');
                if ($currentGroup) {
                    $q->orWhereHas('scheduleMember', fn ($mq) => $mq->where('schedule_group_id', $currentGroup->id));
                }
            })
            ->orderBy('absent_number')
            ->get(['id', 'absent_number', 'name', 'gender']);

        $jobSuggestions = ScheduleMember::query()
            ->select('job')
            ->distinct()
            ->pluck('job')
            ->merge(DutyLog::query()->select('task')->distinct()->pluck('task'))
            ->filter()
            ->unique()
            ->values()
            ->all();

        return response()->json([
            'data' => [
                'group' => $currentGroup ? [
                    'id' => $currentGroup->id,
                    'day' => $currentGroup->day,
                    'group_name' => $currentGroup->group_name,
                    'duty_time' => substr($currentGroup->duty_time, 0, 5),
                    'status' => $currentGroup->status,
                    'members' => $currentGroup->members->map(fn ($m) => [
                        'id' => $m->id,
                        'student_id' => $m->student_id,
                        'student_name' => $m->student?->name,
                        'absent_number' => $m->student?->absent_number,
                        'job' => $m->job,
                    ])->values()->all(),
                ] : null,
                'available_students' => $availableStudents,
                'job_suggestions' => $jobSuggestions,
            ],
        ]);
    }

    public function saveGroup(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'day' => ['required', 'in:Senin,Selasa,Rabu,Kamis,Jumat,Sabtu'],
            'group_name' => ['nullable', 'string', 'max:100'],
            'duty_time' => ['required', 'regex:/^\d{2}:\d{2}(:\d{2})?$/'],
            'status' => ['required', 'in:Aktif,Nonaktif'],
            'members' => ['required', 'array', 'min:1'],
            'members.*.student_id' => ['required', 'integer', 'exists:students,id'],
            'members.*.job' => ['required', 'string', 'max:255'],
        ], [
            'members.required' => 'Minimal pilih 1 anggota untuk kelompok.',
            'members.min' => 'Minimal pilih 1 anggota untuk kelompok.',
            'members.*.student_id.required' => 'Siswa wajib dipilih.',
            'members.*.job.required' => 'Job anggota wajib diisi.',
        ]);

        $studentIds = collect($validated['members'])->pluck('student_id')->map(fn ($id) => (int) $id);
        if ($studentIds->duplicates()->isNotEmpty()) {
            return response()->json(['message' => 'Siswa yang sama tidak boleh dipilih dua kali dalam satu kelompok.'], 422);
        }

        $existingGroup = ScheduleGroup::where('day', $validated['day'])->first();

        $conflict = ScheduleMember::query()
            ->whereIn('student_id', $studentIds)
            ->when($existingGroup, fn ($q) => $q->where('schedule_group_id', '!=', $existingGroup->id))
            ->with(['student:id,name', 'group:id,day'])
            ->first();

        if ($conflict) {
            return response()->json([
                'message' => "{$conflict->student?->name} sudah terdaftar di kelompok hari {$conflict->group?->day}.",
            ], 422);
        }

        $group = DB::transaction(function () use ($validated) {
            $group = ScheduleGroup::updateOrCreate(
                ['day' => $validated['day']],
                [
                    'group_name' => trim((string) ($validated['group_name'] ?: '')) ?: 'Kelompok '.$validated['day'],
                    'duty_time' => strlen($validated['duty_time']) === 5 ? $validated['duty_time'].':00' : $validated['duty_time'],
                    'status' => $validated['status'],
                ]
            );

            $group->members()->delete();

            foreach ($validated['members'] as $member) {
                $group->members()->create([
                    'student_id' => (int) $member['student_id'],
                    'job' => trim($member['job']),
                ]);
            }

            return $group->load('members.student:id,absent_number,name');
        });

        PiketinCache::clearSchedules();
        GenerateSchedulePdfJob::dispatch();

        return response()->json([
            'message' => "Jadwal {$group->group_name} berhasil disimpan.",
            'data' => $group,
        ]);
    }

    public function destroyMember(ScheduleMember $member): JsonResponse
    {
        $member->delete();

        PiketinCache::clearSchedules();
        GenerateSchedulePdfJob::dispatch();

        return response()->json(['message' => 'Anggota berhasil dihapus dari kelompok.']);
    }
}

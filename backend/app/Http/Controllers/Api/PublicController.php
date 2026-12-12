<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateSchedulePdfJob;
use App\Models\AboutItem;
use App\Models\Announcement;
use App\Models\ClassSetting;
use App\Models\DutyLog;
use App\Models\OrganizationMember;
use App\Models\ScheduleGroup;
use App\Support\DutyLogSync;
use App\Support\PiketinCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PublicController extends Controller
{
    public function schedules(): JsonResponse
    {
        $groups = Cache::remember(PiketinCache::SCHEDULES_KEY, PiketinCache::TTL_SECONDS, function () {
            return ScheduleGroup::query()
                ->where('status', 'Aktif')
                ->whereIn('day', ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'])
                ->with(['members' => function ($q) {
                    $q->whereHas('student', fn ($sq) => $sq->where('status', 'Aktif'))
                        ->with('student:id,absent_number,name,gender,status')
                        ->orderByRaw("CASE role WHEN 'Ketua' THEN 1 ELSE 2 END")
                        ->orderBy('id');
                }])
                ->orderByRaw(ScheduleGroup::DAY_ORDER_SQL)
                ->get()
                ->map(fn (ScheduleGroup $group) => [
                    'id' => $group->id,
                    'day' => $group->day,
                    'group_name' => $group->group_name,
                    'duty_time' => substr($group->duty_time, 0, 5),
                    'status' => $group->status,
                    'members' => $group->members->map(fn ($member) => [
                        'id' => $member->id,
                        'student_id' => $member->student_id,
                        'student_name' => $member->student?->name,
                        'absent_number' => $member->student?->absent_number,
                        'role' => $member->role,
                    ])->values()->all(),
                ])
                ->values()
                ->all();
        });

        return response()->json(['data' => $groups]);
    }

    public function history(Request $request): JsonResponse
    {
        DutyLogSync::ensureRecentWorkdays(true);

        $monthParam = $request->query('month');
        $yearParam = $request->query('year');
        $page = max(1, (int) $request->query('page', 1));

        $month = null;
        $year = null;
        if ($monthParam && preg_match('/^(\d{4})-(\d{2})$/', $monthParam, $matches)) {
            $year = $matches[1];
            $month = $matches[2];
        } else {
            if ($monthParam !== null && $monthParam !== '') {
                if (! preg_match('/^(0?[1-9]|1[0-2])$/', (string) $monthParam)) {
                    return response()->json(['message' => 'Bulan harus antara 1 sampai 12.'], 422);
                }
                $month = str_pad((string) $monthParam, 2, '0', STR_PAD_LEFT);
            }
            if ($yearParam !== null && $yearParam !== '') {
                if (! preg_match('/^\d{4}$/', (string) $yearParam)) {
                    return response()->json(['message' => 'Format tahun harus 4 digit (YYYY).'], 422);
                }
                $year = (string) $yearParam;
            }
        }

        $result = Cache::remember(
            PiketinCache::historyKey($month, $year, $page),
            PiketinCache::TTL_SECONDS,
            function () use ($month, $year, $page) {
                $query = DutyLog::query()
                    ->with('student:id,absent_number,name')
                    ->orderByDesc('duty_date')
                    ->orderByDesc('id');

                if ($year) {
                    $query->whereYear('duty_date', (int) $year);
                }
                if ($month) {
                    $query->whereMonth('duty_date', (int) $month);
                }

                $paginator = $query->paginate(6, ['*'], 'page', $page);

                return [
                    'data' => collect($paginator->items())->map(fn (DutyLog $log) => [
                        'id' => $log->id,
                        'student_id' => $log->student_id,
                        'student_name' => $log->student?->name,
                        'duty_date' => $log->duty_date,
                        'role' => $log->role,
                        'status' => $log->status,
                        'note' => $log->note,
                    ])->values()->all(),
                    'meta' => [
                        'current_page' => $paginator->currentPage(),
                        'last_page' => $paginator->lastPage(),
                        'per_page' => $paginator->perPage(),
                        'total' => $paginator->total(),
                    ],
                ];
            }
        );

        return response()->json($result);
    }

    public function announcements(): JsonResponse
    {
        $today = now('Asia/Jakarta')->toDateString();

        $items = Cache::remember(PiketinCache::ANNOUNCEMENTS_KEY, PiketinCache::TTL_SECONDS, function () use ($today) {
            return Announcement::query()
                ->where('status', 'Aktif')
                ->whereDate('end_date', '>=', $today)
                ->orderByDesc('created_at')
                ->orderByDesc('id')
                ->get(['id', 'title', 'content', 'end_date', 'status', 'created_at'])
                ->toArray();
        });

        return response()->json(['data' => $items]);
    }

    public function about(): JsonResponse
    {
        $data = Cache::remember(PiketinCache::ABOUT_KEY, PiketinCache::TTL_SECONDS, function () {
            $classSetting = ClassSetting::first(['id', 'class_name', 'school_year']);
            $rules = AboutItem::query()
                ->where('type', 'aturan')
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'type', 'text', 'sort_order'])
                ->toArray();
            $organization = OrganizationMember::query()
                ->orderBy('sort_order')
                ->get(['id', 'position_key', 'position_label', 'name', 'sort_order'])
                ->toArray();

            return [
                'class_setting' => $classSetting?->toArray(),
                'rules' => $rules,
                'organization' => $organization,
            ];
        });

        return response()->json(['data' => $data]);
    }

    public function downloadPdf(): BinaryFileResponse
    {
        if (! Storage::disk('local')->exists(GenerateSchedulePdfJob::STORAGE_PATH)) {
            GenerateSchedulePdfJob::dispatchSync();
        }

        $fullPath = Storage::disk('local')->path(GenerateSchedulePdfJob::STORAGE_PATH);

        return response()->download($fullPath, 'jadwal-piket.pdf', [
            'Content-Type' => 'application/pdf',
        ]);
    }
}

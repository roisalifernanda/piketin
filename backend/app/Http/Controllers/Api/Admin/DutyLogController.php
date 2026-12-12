<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\DutyLog;
use App\Support\DutyLogSync;
use App\Support\PiketinCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DutyLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        DutyLogSync::ensureRecentWorkdays(true);

        $dateParam = $request->query('date');
        $monthParam = $request->query('month');
        $yearParam = $request->query('year');
        $search = trim((string) $request->query('search', ''));
        $page = max(1, (int) $request->query('page', 1));

        if ($dateParam !== null && $dateParam !== '' && ! preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $dateParam)) {
            return response()->json(['message' => 'Format tanggal harus YYYY-MM-DD.'], 422);
        }

        $month = null;
        $year = null;
        if (! $dateParam) {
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
        }

        $query = DutyLog::query()
            ->with('student:id,absent_number,name')
            ->orderByDesc('duty_date')
            ->orderByRaw("CASE role WHEN 'Ketua' THEN 1 ELSE 2 END")
            ->orderByDesc('id');

        if ($dateParam) {
            $query->whereDate('duty_date', $dateParam);
        } else {
            if ($year) {
                $query->whereYear('duty_date', (int) $year);
            }
            if ($month) {
                $query->whereMonth('duty_date', (int) $month);
            }
        }

        if ($search !== '') {
            $query->whereHas('student', fn ($q) => $q->where('name', 'like', "%{$search}%"));
        }

        $paginator = $query->paginate(6, ['*'], 'page', $page);

        $logs = collect($paginator->items())->map(fn (DutyLog $log) => [
            'id' => $log->id,
            'student_id' => $log->student_id,
            'student_name' => $log->student?->name,
            'duty_date' => $log->duty_date,
            'role' => $log->role,
            'status' => $log->status,
            'note' => $log->note,
        ])->values()->all();

        return response()->json([
            'data' => $logs,
            'meta' => [
                'current_page' => $paginator->currentPage(),
                'last_page' => $paginator->lastPage(),
                'per_page' => $paginator->perPage(),
                'total' => $paginator->total(),
            ],
        ]);
    }

    public function reminders(): JsonResponse
    {
        DutyLogSync::ensureRecentWorkdays(true);

        $now = now('Asia/Jakarta');
        $todayStr = $now->toDateString();
        $minDateStr = $now->copy()->subDays(7)->toDateString();

        $pending = DutyLog::query()
            ->with('student:id,absent_number,name')
            ->where('status', 'Belum diabsen')
            ->whereDate('duty_date', '>=', $minDateStr)
            ->whereDate('duty_date', '<=', $todayStr)
            ->orderByDesc('duty_date')
            ->orderByRaw("CASE role WHEN 'Ketua' THEN 1 ELSE 2 END")
            ->orderBy('id')
            ->get()
            ->map(fn (DutyLog $log) => [
                'id' => $log->id,
                'student_id' => $log->student_id,
                'student_name' => $log->student?->name,
                'duty_date' => $log->duty_date,
                'role' => $log->role,
                'status' => $log->status,
            ])
            ->values()
            ->all();

        return response()->json(['data' => $pending]);
    }

    public function update(Request $request, DutyLog $dutyLog): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:Belum diabsen,Sudah piket,Tidak piket,Izin'],
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $dutyLog->update($validated);
        PiketinCache::clearHistory();

        return response()->json([
            'message' => 'Status riwayat piket berhasil diperbarui.',
            'data' => $dutyLog->load('student:id,absent_number,name'),
        ]);
    }
}

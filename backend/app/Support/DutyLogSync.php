<?php

namespace App\Support;

use App\Models\DutyLog;
use App\Models\ScheduleGroup;
use Carbon\CarbonInterface;

class DutyLogSync
{
    public const DAY_MAP = [
        1 => 'Senin',
        2 => 'Selasa',
        3 => 'Rabu',
        4 => 'Kamis',
        5 => 'Jumat',
    ];

    public static function ensureForDate(CarbonInterface $date, bool $respectStartTime = true): int
    {
        $now = now('Asia/Jakarta');
        $targetDate = $date->copy()->setTimezone('Asia/Jakarta')->startOfDay();
        $today = $now->copy()->startOfDay();
        $minDate = $today->copy()->subDays(7);

        if ($targetDate->gt($today) || $targetDate->lt($minDate)) {
            return 0;
        }

        $dayName = self::DAY_MAP[$targetDate->dayOfWeekIso] ?? null;
        if ($dayName === null) {
            return 0;
        }

        $group = ScheduleGroup::query()
            ->where('day', $dayName)
            ->where('status', 'Aktif')
            ->with(['members' => function ($q) {
                $q->whereHas('student', fn ($sq) => $sq->where('status', 'Aktif'));
            }])
            ->first();

        if (! $group) {
            return 0;
        }

        if ($respectStartTime && $targetDate->isSameDay($today)) {
            if ($now->format('H:i:s') < $group->duty_time) {
                return 0;
            }
        }

        $dateStr = $targetDate->toDateString();
        $created = 0;

        foreach ($group->members as $member) {
            $log = DutyLog::firstOrCreate(
                [
                    'student_id' => $member->student_id,
                    'duty_date' => $dateStr,
                ],
                [
                    'role' => $member->role,
                    'status' => 'Belum diabsen',
                    'note' => null,
                ]
            );

            if ($log->wasRecentlyCreated) {
                $created++;
            }
        }

        if ($created > 0) {
            PiketinCache::clearHistory();
        }

        return $created;
    }

    public static function ensureRecentWorkdays(bool $respectStartTime = true): int
    {
        $now = now('Asia/Jakarta');
        $total = 0;

        for ($i = 0; $i <= 7; $i++) {
            $total += self::ensureForDate($now->copy()->subDays($i), $respectStartTime);
        }

        return $total;
    }
}

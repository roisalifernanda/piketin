<?php

namespace App\Console\Commands;

use App\Models\Announcement;
use App\Models\DutyLog;
use App\Models\ScheduleGroup;
use App\Support\PiketinCache;
use Illuminate\Console\Command;

class DailySyncCommand extends Command
{
    protected $signature = 'piketin:daily-sync';

    protected $description = 'Buat riwayat piket harian otomatis per anggota kelompok dan nonaktifkan pengumuman kedaluwarsa';

    private const DAY_MAP = [
        1 => 'Senin',
        2 => 'Selasa',
        3 => 'Rabu',
        4 => 'Kamis',
        5 => 'Jumat',
        6 => 'Sabtu',
    ];

    public function handle(): int
    {
        $today = now();
        $todayDate = $today->toDateString();
        $dayName = self::DAY_MAP[$today->dayOfWeekIso] ?? null;

        $createdCount = 0;
        if ($dayName !== null) {
            $group = ScheduleGroup::query()
                ->where('day', $dayName)
                ->where('status', 'Aktif')
                ->with(['members' => function ($q) {
                    $q->whereHas('student', fn ($sq) => $sq->where('status', 'Aktif'));
                }])
                ->first();

            if ($group) {
                foreach ($group->members as $member) {
                    $exists = DutyLog::query()
                        ->where('student_id', $member->student_id)
                        ->whereDate('duty_date', $todayDate)
                        ->exists();

                    if (! $exists) {
                        DutyLog::create([
                            'student_id' => $member->student_id,
                            'duty_date' => $todayDate,
                            'task' => $member->job,
                            'status' => 'Belum piket',
                            'note' => null,
                        ]);
                        $createdCount++;
                    }
                }
            }
        }

        if ($createdCount > 0) {
            PiketinCache::clearHistory();
        }

        $expiredCount = Announcement::query()
            ->where('status', 'Aktif')
            ->whereDate('end_date', '<', $todayDate)
            ->update(['status' => 'Nonaktif']);

        if ($expiredCount > 0) {
            PiketinCache::clearAnnouncements();
        }

        $this->info("Daily sync selesai: {$createdCount} riwayat dibuat, {$expiredCount} pengumuman dinonaktifkan.");

        return self::SUCCESS;
    }
}

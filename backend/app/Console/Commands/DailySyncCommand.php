<?php

namespace App\Console\Commands;

use App\Models\Announcement;
use App\Support\DutyLogSync;
use App\Support\PiketinCache;
use Illuminate\Console\Command;

class DailySyncCommand extends Command
{
    protected $signature = 'piketin:daily-sync';

    protected $description = 'Buat riwayat piket otomatis (WIB) dan nonaktifkan pengumuman kedaluwarsa';

    public function handle(): int
    {
        $createdCount = DutyLogSync::ensureRecentWorkdays(true);

        $todayDate = now('Asia/Jakarta')->toDateString();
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

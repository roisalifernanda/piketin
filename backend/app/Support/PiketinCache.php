<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

class PiketinCache
{
    public const SCHEDULES_KEY = 'piketin:public:schedules:v2';
    public const ANNOUNCEMENTS_KEY = 'piketin:public:announcements';
    public const ABOUT_KEY = 'piketin:public:about';
    public const HISTORY_VERSION_KEY = 'piketin:public:history_version';
    public const TTL_SECONDS = 60;

    public static function clearSchedules(): void
    {
        Cache::forget(self::SCHEDULES_KEY);
    }

    public static function clearAnnouncements(): void
    {
        Cache::forget(self::ANNOUNCEMENTS_KEY);
    }

    public static function clearAbout(): void
    {
        Cache::forget(self::ABOUT_KEY);
    }

    public static function clearHistory(): void
    {
        $version = (int) Cache::get(self::HISTORY_VERSION_KEY, 1);
        Cache::forever(self::HISTORY_VERSION_KEY, $version + 1);
    }

    public static function historyKey(?string $month, ?string $year, int $page): string
    {
        $version = (int) Cache::get(self::HISTORY_VERSION_KEY, 1);

        return "piketin:public:history:v{$version}:".($year ?: 'all').':'.($month ?: 'all').":p{$page}";
    }
}

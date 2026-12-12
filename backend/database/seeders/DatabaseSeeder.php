<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Semua data di bawah adalah DATA DEMO.
        $this->call([
            AdminSeeder::class,
            StudentSeeder::class,
            ScheduleGroupSeeder::class,
            AnnouncementSeeder::class,
            ClassSettingSeeder::class,
            AboutItemSeeder::class,
            OrganizationMemberSeeder::class,
        ]);
    }
}

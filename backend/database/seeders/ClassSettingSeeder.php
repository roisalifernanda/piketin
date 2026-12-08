<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: info kelas contoh.
class ClassSettingSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('class_settings')->insert([
            'class_name' => 'XII IPA 1 (DEMO)',
            'school_year' => '2025/2026',
        ]);
    }
}

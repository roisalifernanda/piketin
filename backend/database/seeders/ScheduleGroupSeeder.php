<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: kelompok jadwal piket contoh, Senin sampai Sabtu.
class ScheduleGroupSeeder extends Seeder
{
    public function run(): void
    {
        $students = DB::table('students')->pluck('id', 'absent_number');

        $days = [
            ['day' => 'Senin', 'absent' => 1, 'job' => 'Menyapu lantai'],
            ['day' => 'Selasa', 'absent' => 2, 'job' => 'Mengepel lantai'],
            ['day' => 'Rabu', 'absent' => 3, 'job' => 'Membuang sampah'],
            ['day' => 'Kamis', 'absent' => 4, 'job' => 'Merapikan meja'],
            ['day' => 'Jumat', 'absent' => 5, 'job' => 'Menghapus papan tulis'],
            ['day' => 'Sabtu', 'absent' => 6, 'job' => 'Menyiram tanaman'],
        ];

        foreach ($days as $item) {
            $groupId = DB::table('schedule_groups')->insertGetId([
                'day' => $item['day'],
                'group_name' => 'Kelompok '.$item['day'],
                'duty_time' => '07:00:00',
                'status' => 'Aktif',
            ]);

            if (isset($students[$item['absent']])) {
                DB::table('schedule_members')->insert([
                    'schedule_group_id' => $groupId,
                    'student_id' => $students[$item['absent']],
                    'job' => $item['job'],
                ]);
            }
        }
    }
}

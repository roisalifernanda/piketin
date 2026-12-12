<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: 5 kelompok piket Senin sampai Jumat, masing-masing 1 Ketua dan 4 Anggota.
class ScheduleGroupSeeder extends Seeder
{
    public function run(): void
    {
        $students = DB::table('students')->pluck('id', 'absent_number');

        $days = [
            'Senin' => [1, 2, 3, 4, 5],
            'Selasa' => [6, 7, 8, 9, 10],
            'Rabu' => [11, 12, 13, 14, 15],
            'Kamis' => [16, 17, 18, 19, 20],
            'Jumat' => [21, 22, 23, 24, 25],
        ];

        foreach ($days as $day => $absents) {
            $groupId = DB::table('schedule_groups')->insertGetId([
                'day' => $day,
                'group_name' => 'Kelompok '.$day,
                'duty_time' => '07:00:00',
                'status' => 'Aktif',
            ]);

            foreach ($absents as $idx => $absent) {
                if (isset($students[$absent])) {
                    DB::table('schedule_members')->insert([
                        'schedule_group_id' => $groupId,
                        'student_id' => $students[$absent],
                        'role' => $idx === 0 ? 'Ketua' : 'Anggota',
                    ]);
                }
            }
        }
    }
}

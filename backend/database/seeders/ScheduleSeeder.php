<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: jadwal piket contoh, Senin sampai Sabtu.
class ScheduleSeeder extends Seeder
{
    public function run(): void
    {
        $students = DB::table('students')->pluck('id', 'absent_number');

        $schedules = [
            ['student_id' => $students[1], 'day' => 'Senin', 'task' => 'Menyapu lantai', 'duty_time' => '07:00:00', 'status' => 'Aktif'],
            ['student_id' => $students[2], 'day' => 'Selasa', 'task' => 'Mengepel lantai', 'duty_time' => '07:00:00', 'status' => 'Aktif'],
            ['student_id' => $students[3], 'day' => 'Rabu', 'task' => 'Membuang sampah', 'duty_time' => '07:00:00', 'status' => 'Aktif'],
            ['student_id' => $students[4], 'day' => 'Kamis', 'task' => 'Merapikan meja', 'duty_time' => '07:00:00', 'status' => 'Aktif'],
            ['student_id' => $students[5], 'day' => 'Jumat', 'task' => 'Menghapus papan tulis', 'duty_time' => '07:00:00', 'status' => 'Aktif'],
            ['student_id' => $students[6], 'day' => 'Sabtu', 'task' => 'Menyiram tanaman', 'duty_time' => '07:00:00', 'status' => 'Aktif'],
        ];

        DB::table('schedules')->insert($schedules);
    }
}

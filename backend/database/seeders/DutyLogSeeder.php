<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: riwayat piket contoh.
class DutyLogSeeder extends Seeder
{
    public function run(): void
    {
        $students = DB::table('students')->pluck('id', 'absent_number');

        $logs = [
            ['student_id' => $students[1], 'duty_date' => now()->subDays(1)->toDateString(), 'task' => 'Menyapu lantai', 'status' => 'Sudah piket', 'note' => null],
            ['student_id' => $students[2], 'duty_date' => now()->subDays(1)->toDateString(), 'task' => 'Mengepel lantai', 'status' => 'Sudah piket', 'note' => null],
            ['student_id' => $students[3], 'duty_date' => now()->subDays(2)->toDateString(), 'task' => 'Membuang sampah', 'status' => 'Izin', 'note' => 'Sakit'],
            ['student_id' => $students[4], 'duty_date' => now()->subDays(2)->toDateString(), 'task' => 'Merapikan meja', 'status' => 'Sudah piket', 'note' => null],
            ['student_id' => $students[5], 'duty_date' => now()->subDays(3)->toDateString(), 'task' => 'Menghapus papan tulis', 'status' => 'Belum piket', 'note' => null],
        ];

        DB::table('duty_logs')->insert($logs);
    }
}

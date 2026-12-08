<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: siswa contoh.
class StudentSeeder extends Seeder
{
    public function run(): void
    {
        $students = [
            ['absent_number' => 1, 'name' => 'Andi Pratama', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 2, 'name' => 'Bunga Lestari', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 3, 'name' => 'Citra Dewi', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 4, 'name' => 'Dimas Saputra', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 5, 'name' => 'Eka Putri', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 6, 'name' => 'Fajar Nugroho', 'gender' => 'L', 'status' => 'Aktif'],
        ];

        DB::table('students')->insert($students);
    }
}

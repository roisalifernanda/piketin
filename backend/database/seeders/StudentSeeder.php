<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: 25 siswa contoh dengan nama Indonesia (nomor absen 1-25).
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
            ['absent_number' => 7, 'name' => 'Gita Permata', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 8, 'name' => 'Hendra Wijaya', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 9, 'name' => 'Intan Sari', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 10, 'name' => 'Joko Susanto', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 11, 'name' => 'Kartika Rahma', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 12, 'name' => 'Lukman Hakim', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 13, 'name' => 'Maya Puspita', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 14, 'name' => 'Nanda Kurniawan', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 15, 'name' => 'Oktavia Wulandari', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 16, 'name' => 'Putra Mahendra', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 17, 'name' => 'Qori Amelia', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 18, 'name' => 'Rizky Ramadhan', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 19, 'name' => 'Salsa Nabila', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 20, 'name' => 'Taufik Hidayat', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 21, 'name' => 'Utami Ningrum', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 22, 'name' => 'Vino Aditya', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 23, 'name' => 'Wulan Anggraini', 'gender' => 'P', 'status' => 'Aktif'],
            ['absent_number' => 24, 'name' => 'Yoga Firmansyah', 'gender' => 'L', 'status' => 'Aktif'],
            ['absent_number' => 25, 'name' => 'Zahra Safitri', 'gender' => 'P', 'status' => 'Aktif'],
        ];

        DB::table('students')->insert($students);
    }
}

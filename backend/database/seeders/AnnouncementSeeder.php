<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: pengumuman contoh, satu aktif dan satu sudah nonaktif.
class AnnouncementSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('announcements')->insert([
            [
                'title' => '[DEMO] Kerja Bakti Kelas',
                'content' => 'Kerja bakti kelas dilaksanakan hari Sabtu setelah jam pelajaran.',
                'end_date' => now()->addDays(7)->toDateString(),
                'status' => 'Aktif',
                'created_at' => now(),
            ],
            [
                'title' => '[DEMO] Libur Semester',
                'content' => 'Pengumuman libur semester yang sudah berakhir.',
                'end_date' => now()->subDays(1)->toDateString(),
                'status' => 'Nonaktif',
                'created_at' => now()->subDays(10),
            ],
        ]);
    }
}

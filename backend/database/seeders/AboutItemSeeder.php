<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: aturan piket dan kontak pengurus kelas contoh.
class AboutItemSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('about_items')->insert([
            ['type' => 'aturan', 'text' => 'Datang tepat waktu sesuai jam piket.', 'role' => null, 'sort_order' => 1],
            ['type' => 'aturan', 'text' => 'Piket sesuai jadwal yang sudah ditentukan.', 'role' => null, 'sort_order' => 2],
            ['type' => 'aturan', 'text' => 'Buang sampah pada tempatnya.', 'role' => null, 'sort_order' => 3],
            ['type' => 'kontak', 'text' => 'Budi Santoso', 'role' => 'Ketua Kelas', 'sort_order' => 1],
            ['type' => 'kontak', 'text' => 'Siti Aminah', 'role' => 'Wakil Ketua', 'sort_order' => 2],
            ['type' => 'kontak', 'text' => 'Rudi Hartono', 'role' => 'Sekretaris', 'sort_order' => 3],
        ]);
    }
}

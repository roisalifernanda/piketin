<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: aturan piket kelas contoh.
class AboutItemSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('about_items')->insert([
            ['type' => 'aturan', 'text' => 'Datang tepat waktu sesuai jam piket.', 'role' => null, 'sort_order' => 1],
            ['type' => 'aturan', 'text' => 'Piket sesuai jadwal yang sudah ditentukan.', 'role' => null, 'sort_order' => 2],
            ['type' => 'aturan', 'text' => 'Buang sampah pada tempatnya.', 'role' => null, 'sort_order' => 3],
        ]);
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

// DATA DEMO: 8 posisi tetap struktur organisasi kelas.
class OrganizationMemberSeeder extends Seeder
{
    public function run(): void
    {
        $positions = [
            ['position_key' => 'kepala_sekolah', 'position_label' => 'Kepala Sekolah', 'name' => 'Drs. Hendra Kusuma, M.Pd.', 'sort_order' => 1],
            ['position_key' => 'wali_kelas', 'position_label' => 'Wali Kelas', 'name' => 'Ibu Ratna Sari, S.Pd.', 'sort_order' => 2],
            ['position_key' => 'ketua_kelas', 'position_label' => 'Ketua Kelas', 'name' => 'Andi Pratama', 'sort_order' => 3],
            ['position_key' => 'wakil_ketua_kelas', 'position_label' => 'Wakil Ketua Kelas', 'name' => 'Bunga Lestari', 'sort_order' => 4],
            ['position_key' => 'sekretaris_1', 'position_label' => 'Sekretaris 1', 'name' => 'Citra Dewi', 'sort_order' => 5],
            ['position_key' => 'sekretaris_2', 'position_label' => 'Sekretaris 2', 'name' => 'Eka Putri', 'sort_order' => 6],
            ['position_key' => 'bendahara_1', 'position_label' => 'Bendahara 1', 'name' => 'Dimas Saputra', 'sort_order' => 7],
            ['position_key' => 'bendahara_2', 'position_label' => 'Bendahara 2', 'name' => 'Fajar Nugroho', 'sort_order' => 8],
        ];

        foreach ($positions as $pos) {
            DB::table('organization_members')->updateOrInsert(
                ['position_key' => $pos['position_key']],
                $pos
            );
        }
    }
}

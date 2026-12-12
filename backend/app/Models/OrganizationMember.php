<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrganizationMember extends Model
{
    public const FIXED_POSITIONS = [
        'kepala_sekolah' => ['label' => 'Kepala Sekolah', 'sort_order' => 1],
        'wali_kelas' => ['label' => 'Wali Kelas', 'sort_order' => 2],
        'ketua_kelas' => ['label' => 'Ketua Kelas', 'sort_order' => 3],
        'wakil_ketua_kelas' => ['label' => 'Wakil Ketua Kelas', 'sort_order' => 4],
        'sekretaris_1' => ['label' => 'Sekretaris 1', 'sort_order' => 5],
        'sekretaris_2' => ['label' => 'Sekretaris 2', 'sort_order' => 6],
        'bendahara_1' => ['label' => 'Bendahara 1', 'sort_order' => 7],
        'bendahara_2' => ['label' => 'Bendahara 2', 'sort_order' => 8],
    ];

    public $timestamps = false;

    protected $fillable = [
        'position_key',
        'position_label',
        'name',
        'sort_order',
    ];
}

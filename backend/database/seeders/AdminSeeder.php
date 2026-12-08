<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

// DATA DEMO: akun admin contoh.
class AdminSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('admins')->insert([
            'username' => 'admin',
            'password' => Hash::make('admin123'),
            'display_name' => 'Admin DEMO',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}

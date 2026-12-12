<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('duty_logs', function (Blueprint $table) {
            $table->string('status')->default('Belum diabsen')->change();
        });

        DB::table('duty_logs')
            ->where('status', 'Belum piket')
            ->update(['status' => 'Belum diabsen']);
    }

    public function down(): void
    {
        DB::table('duty_logs')
            ->where('status', 'Belum diabsen')
            ->update(['status' => 'Belum piket']);

        Schema::table('duty_logs', function (Blueprint $table) {
            $table->string('status')->default('Belum piket')->change();
        });
    }
};

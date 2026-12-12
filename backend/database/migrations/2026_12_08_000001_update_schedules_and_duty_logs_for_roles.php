<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('schedule_members', function (Blueprint $table) {
            $table->dropColumn('job');
            $table->string('role')->default('Anggota');
        });

        Schema::table('duty_logs', function (Blueprint $table) {
            $table->dropColumn('task');
            $table->string('role')->default('Anggota')->after('duty_date');
            $table->unique(['student_id', 'duty_date'], 'duty_logs_student_date_unique');
        });
    }

    public function down(): void
    {
        Schema::table('duty_logs', function (Blueprint $table) {
            $table->dropUnique('duty_logs_student_date_unique');
            $table->dropColumn('role');
            $table->string('task')->after('duty_date');
        });

        Schema::table('schedule_members', function (Blueprint $table) {
            $table->dropColumn('role');
            $table->string('job');
        });
    }
};

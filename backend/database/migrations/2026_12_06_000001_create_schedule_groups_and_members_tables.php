<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedule_groups', function (Blueprint $table) {
            $table->id();
            $table->string('day')->unique();
            $table->string('group_name');
            $table->time('duty_time')->default('07:00:00');
            $table->string('status')->default('Aktif');
        });

        Schema::create('schedule_members', function (Blueprint $table) {
            $table->id();
            $table->foreignId('schedule_group_id')->constrained('schedule_groups')->cascadeOnDelete();
            $table->foreignId('student_id')->unique()->constrained('students')->cascadeOnDelete();
            $table->string('job');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedule_members');
        Schema::dropIfExists('schedule_groups');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->string('day')->index();
            $table->string('task');
            $table->time('duty_time');
            $table->string('status')->default('Aktif');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedules');
    }
};

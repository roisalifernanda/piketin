<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('absent_number')->unique();
            $table->string('name')->index();
            $table->string('gender', 1);
            $table->string('status')->default('Aktif');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('class_settings', function (Blueprint $table) {
            $table->id();
            $table->string('class_name');
            $table->string('school_year');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('class_settings');
    }
};

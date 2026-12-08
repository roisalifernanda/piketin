<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('schedules')) {
            return;
        }

        $oldRows = DB::table('schedules')->orderBy('id')->get();
        $oldCount = $oldRows->count();

        foreach ($oldRows->groupBy('day') as $day => $rows) {
            $first = $rows->first();
            $groupId = DB::table('schedule_groups')->insertGetId([
                'day' => $day,
                'group_name' => 'Kelompok '.$day,
                'duty_time' => $first->duty_time ?? '07:00:00',
                'status' => $first->status ?? 'Aktif',
            ]);

            foreach ($rows as $row) {
                DB::table('schedule_members')->insert([
                    'schedule_group_id' => $groupId,
                    'student_id' => $row->student_id,
                    'job' => $row->task,
                ]);
            }
        }

        $newCount = DB::table('schedule_members')->count();
        if ($newCount !== $oldCount) {
            throw new RuntimeException("Verifikasi pemindahan gagal: {$oldCount} baris lama vs {$newCount} baris baru.");
        }

        Schema::dropIfExists('schedules');
    }

    public function down(): void
    {
        if (! Schema::hasTable('schedules')) {
            Schema::create('schedules', function (Blueprint $table) {
                $table->id();
                $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
                $table->string('day')->index();
                $table->string('task');
                $table->time('duty_time');
                $table->string('status')->default('Aktif');
            });
        }

        $members = DB::table('schedule_members')
            ->join('schedule_groups', 'schedule_groups.id', '=', 'schedule_members.schedule_group_id')
            ->select(
                'schedule_members.student_id',
                'schedule_groups.day',
                'schedule_members.job as task',
                'schedule_groups.duty_time',
                'schedule_groups.status'
            )
            ->get();

        foreach ($members as $member) {
            DB::table('schedules')->insert([
                'student_id' => $member->student_id,
                'day' => $member->day,
                'task' => $member->task,
                'duty_time' => $member->duty_time,
                'status' => $member->status,
            ]);
        }
    }
};

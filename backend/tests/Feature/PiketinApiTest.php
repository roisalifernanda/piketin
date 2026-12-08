<?php

namespace Tests\Feature;

use App\Models\AboutItem;
use App\Models\Admin;
use App\Models\Announcement;
use App\Models\ClassSetting;
use App\Models\DutyLog;
use App\Models\ScheduleGroup;
use App\Models\ScheduleMember;
use App\Models\Student;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PiketinApiTest extends TestCase
{
    use RefreshDatabase;

    private function createAdmin(): Admin
    {
        return Admin::create([
            'username' => 'admin',
            'password' => 'admin123',
            'display_name' => 'Admin DEMO',
        ]);
    }

    public function test_admin_endpoints_require_authentication(): void
    {
        $this->getJson('/api/admin/me')->assertStatus(401);
        $this->getJson('/api/admin/schedules')->assertStatus(401);
        $this->postJson('/api/admin/students', [])->assertStatus(401);
    }

    public function test_admin_login_rate_limit_password_change_and_logout(): void
    {
        $this->createAdmin();

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/admin/login', [
                'username' => 'admin',
                'password' => 'wrong',
            ])->assertStatus(401);
        }

        $this->postJson('/api/admin/login', [
            'username' => 'admin',
            'password' => 'wrong',
        ])->assertStatus(429);

        $login = $this->withServerVariables(['REMOTE_ADDR' => '10.0.0.2'])
            ->postJson('/api/admin/login', [
                'username' => 'admin',
                'password' => 'admin123',
            ]);

        $login->assertOk()
            ->assertJsonMissing(['password'])
            ->assertJsonPath('admin.username', 'admin');

        $this->putJson('/api/admin/password', [
            'current_password' => 'admin123',
            'new_password' => 'baru1234',
            'new_password_confirmation' => 'baru1234',
        ])->assertOk();

        $admin = Admin::first();
        $this->assertTrue(Hash::check('baru1234', $admin->password));

        $this->postJson('/api/admin/logout')->assertOk();
        $this->getJson('/api/admin/me')->assertStatus(401);
    }

    public function test_public_group_schedules_paginated_history_and_pdf(): void
    {
        $s1 = Student::create(['absent_number' => 1, 'name' => 'Andi', 'gender' => 'L', 'status' => 'Aktif']);
        $s2 = Student::create(['absent_number' => 2, 'name' => 'Budi', 'gender' => 'L', 'status' => 'Nonaktif']);

        $g1 = ScheduleGroup::create(['day' => 'Senin', 'group_name' => 'Kelompok Senin', 'duty_time' => '07:00:00', 'status' => 'Aktif']);
        ScheduleMember::create(['schedule_group_id' => $g1->id, 'student_id' => $s1->id, 'job' => 'Menyapu']);
        ScheduleMember::create(['schedule_group_id' => $g1->id, 'student_id' => $s2->id, 'job' => 'Mengepel']);

        $g2 = ScheduleGroup::create(['day' => 'Selasa', 'group_name' => 'Kelompok Selasa', 'duty_time' => '07:00:00', 'status' => 'Nonaktif']);

        // 7 logs in 2026-12 -> page 1 has 6, page 2 has 1
        for ($i = 1; $i <= 7; $i++) {
            DutyLog::create([
                'student_id' => $s1->id,
                'duty_date' => '2026-12-0'.min($i, 9),
                'task' => "Tugas {$i}",
                'status' => 'Sudah piket',
                'note' => null,
            ]);
        }

        Announcement::create(['title' => 'Aktif', 'content' => 'Isi', 'end_date' => now()->addDay()->toDateString(), 'status' => 'Aktif']);
        Announcement::create(['title' => 'Lewat', 'content' => 'Isi', 'end_date' => now()->subDay()->toDateString(), 'status' => 'Aktif']);

        ClassSetting::create(['class_name' => 'XII IPA 1', 'school_year' => '2025/2026']);
        AboutItem::create(['type' => 'aturan', 'text' => 'Datang tepat waktu', 'role' => null, 'sort_order' => 1]);
        AboutItem::create(['type' => 'kontak', 'text' => 'Siti', 'role' => 'Ketua', 'sort_order' => 1]);

        $this->getJson('/api/public/schedules')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.group_name', 'Kelompok Senin')
            ->assertJsonCount(1, 'data.0.members')
            ->assertJsonPath('data.0.members.0.student_name', 'Andi');

        $this->getJson('/api/public/history?month=12&year=2026&page=1')
            ->assertOk()
            ->assertJsonCount(6, 'data')
            ->assertJsonPath('meta.total', 7)
            ->assertJsonPath('meta.last_page', 2);

        $this->getJson('/api/public/history?month=12&year=2026&page=2')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/public/announcements')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson('/api/public/about')
            ->assertOk()
            ->assertJsonPath('data.class_setting.class_name', 'XII IPA 1');

        $pdf = $this->get('/api/public/schedules/pdf');
        $pdf->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdf->headers->get('content-type'));
    }

    public function test_admin_group_schedule_crud_unique_student_and_cascade_delete(): void
    {
        $admin = $this->createAdmin();
        $this->actingAs($admin, 'admin');

        $this->postJson('/api/admin/students/bulk', [
            'raw_text' => "1\tAndi\tL\n2\tBunga\tP",
        ])->assertStatus(202);

        $andi = Student::where('absent_number', 1)->firstOrFail();
        $bunga = Student::where('absent_number', 2)->firstOrFail();

        // Save Senin group with Andi & Bunga
        $this->postJson('/api/admin/schedules/group', [
            'day' => 'Senin',
            'group_name' => 'Kelompok Senin',
            'duty_time' => '07:00',
            'status' => 'Aktif',
            'members' => [
                ['student_id' => $andi->id, 'job' => 'Menyapu'],
                ['student_id' => $bunga->id, 'job' => 'Mengepel'],
            ],
        ])->assertOk();

        $this->assertDatabaseCount('schedule_groups', 1);
        $this->assertDatabaseCount('schedule_members', 2);

        // Cannot put Andi in Selasa while Andi is in Senin
        $this->postJson('/api/admin/schedules/group', [
            'day' => 'Selasa',
            'group_name' => 'Kelompok Selasa',
            'duty_time' => '07:00',
            'status' => 'Aktif',
            'members' => [
                ['student_id' => $andi->id, 'job' => 'Menyapu'],
            ],
        ])->assertStatus(422);

        // Delete student cascades schedule_members
        $this->deleteJson("/api/admin/students/{$andi->id}")->assertOk();
        $this->assertDatabaseCount('schedule_members', 1);
    }
}

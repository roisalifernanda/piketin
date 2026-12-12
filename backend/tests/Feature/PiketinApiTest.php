<?php

namespace Tests\Feature;

use App\Models\AboutItem;
use App\Models\Admin;
use App\Models\Announcement;
use App\Models\ClassSetting;
use App\Models\DutyLog;
use App\Models\OrganizationMember;
use App\Models\ScheduleGroup;
use App\Models\ScheduleMember;
use App\Models\Student;
use App\Support\DutyLogSync;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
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

    public function test_timezone_is_asia_jakarta_and_generate_today_route_is_removed(): void
    {
        $this->assertSame('Asia/Jakarta', config('app.timezone'));
        $admin = $this->createAdmin();
        $this->actingAs($admin, 'admin');

        $res = $this->postJson('/api/admin/duty-logs/generate-today');
        $this->assertContains($res->status(), [404, 405]);
    }

    public function test_admin_endpoints_require_authentication(): void
    {
        $this->getJson('/api/admin/me')->assertStatus(401);
        $this->getJson('/api/admin/schedules')->assertStatus(401);
        $this->getJson('/api/admin/duty-logs/reminders')->assertStatus(401);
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
        ScheduleMember::create(['schedule_group_id' => $g1->id, 'student_id' => $s1->id, 'role' => 'Ketua']);
        ScheduleMember::create(['schedule_group_id' => $g1->id, 'student_id' => $s2->id, 'role' => 'Anggota']);

        for ($i = 1; $i <= 7; $i++) {
            DutyLog::create([
                'student_id' => $s1->id,
                'duty_date' => '2026-11-0'.$i,
                'role' => 'Ketua',
                'status' => 'Sudah piket',
                'note' => null,
            ]);
        }

        Announcement::create(['title' => 'Aktif', 'content' => 'Isi', 'end_date' => now('Asia/Jakarta')->addDay()->toDateString(), 'status' => 'Aktif']);
        ClassSetting::create(['class_name' => 'XII IPA 1', 'school_year' => '2025/2026']);
        AboutItem::create(['type' => 'aturan', 'text' => 'Datang tepat waktu', 'role' => null, 'sort_order' => 1]);

        $this->getJson('/api/public/schedules')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.members.0.role', 'Ketua');

        $this->getJson('/api/public/history?month=11&year=2026&page=1')
            ->assertOk()
            ->assertJsonCount(6, 'data')
            ->assertJsonPath('meta.total', 7)
            ->assertJsonPath('meta.last_page', 2);

        $pdf = $this->get('/api/public/schedules/pdf');
        $pdf->assertOk();
        $this->assertStringContainsString('application/pdf', (string) $pdf->headers->get('content-type'));
    }

    public function test_admin_group_schedule_validates_days_and_exactly_one_ketua(): void
    {
        $admin = $this->createAdmin();
        $this->actingAs($admin, 'admin');

        $andi = Student::create(['absent_number' => 1, 'name' => 'Andi', 'gender' => 'L', 'status' => 'Aktif']);
        $bunga = Student::create(['absent_number' => 2, 'name' => 'Bunga', 'gender' => 'P', 'status' => 'Aktif']);

        // Reject Saturday
        $this->postJson('/api/admin/schedules/group', [
            'day' => 'Sabtu',
            'duty_time' => '07:00',
            'status' => 'Aktif',
            'members' => [['student_id' => $andi->id, 'role' => 'Ketua']],
        ])->assertStatus(422);

        // Reject 0 Ketua
        $this->postJson('/api/admin/schedules/group', [
            'day' => 'Senin',
            'duty_time' => '07:00',
            'status' => 'Aktif',
            'members' => [
                ['student_id' => $andi->id, 'role' => 'Anggota'],
                ['student_id' => $bunga->id, 'role' => 'Anggota'],
            ],
        ])->assertStatus(422);

        // Reject 2 Ketua
        $this->postJson('/api/admin/schedules/group', [
            'day' => 'Senin',
            'duty_time' => '07:00',
            'status' => 'Aktif',
            'members' => [
                ['student_id' => $andi->id, 'role' => 'Ketua'],
                ['student_id' => $bunga->id, 'role' => 'Ketua'],
            ],
        ])->assertStatus(422);

        // Accept 1 Ketua + 1 Anggota
        $this->postJson('/api/admin/schedules/group', [
            'day' => 'Senin',
            'duty_time' => '07:00',
            'status' => 'Aktif',
            'members' => [
                ['student_id' => $andi->id, 'role' => 'Ketua'],
                ['student_id' => $bunga->id, 'role' => 'Anggota'],
            ],
        ])->assertOk();
    }

    public function test_duty_log_sync_wib_weekend_no_duplicates_and_reminders(): void
    {
        $admin = $this->createAdmin();
        $this->actingAs($admin, 'admin');

        $andi = Student::create(['absent_number' => 1, 'name' => 'Andi', 'gender' => 'L', 'status' => 'Aktif']);
        $gSenin = ScheduleGroup::create(['day' => 'Senin', 'group_name' => 'Kelompok Senin', 'duty_time' => '07:00:00', 'status' => 'Aktif']);
        ScheduleMember::create(['schedule_group_id' => $gSenin->id, 'student_id' => $andi->id, 'role' => 'Ketua']);

        // Monday 06:30 WIB -> before duty_time, should not create
        Carbon::setTestNow(Carbon::create(2026, 12, 7, 6, 30, 0, 'Asia/Jakarta'));
        $this->assertSame(0, DutyLogSync::ensureForDate(now('Asia/Jakarta'), true));

        // Monday 07:05 WIB -> after duty_time, creates 1 log; running again creates 0
        Carbon::setTestNow(Carbon::create(2026, 12, 7, 7, 5, 0, 'Asia/Jakarta'));
        $this->assertSame(1, DutyLogSync::ensureForDate(now('Asia/Jakarta'), true));
        $this->assertSame(0, DutyLogSync::ensureForDate(now('Asia/Jakarta'), true));
        $this->assertDatabaseCount('duty_logs', 1);

        // Saturday -> never creates logs
        Carbon::setTestNow(Carbon::create(2026, 12, 12, 10, 0, 0, 'Asia/Jakarta'));
        $this->assertSame(0, DutyLogSync::ensureForDate(now('Asia/Jakarta'), true));

        // Log older than 7 days stays Belum diabsen and is excluded from reminders
        DutyLog::create([
            'student_id' => $andi->id,
            'duty_date' => '2026-11-28',
            'role' => 'Ketua',
            'status' => 'Belum diabsen',
            'note' => null,
        ]);

        // Reminders returns only Belum diabsen within last 7 days
        Carbon::setTestNow(Carbon::create(2026, 12, 8, 10, 0, 0, 'Asia/Jakarta'));
        $this->getJson('/api/admin/duty-logs/reminders')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', 'Belum diabsen');

        $logId = DutyLog::whereDate('duty_date', '2026-12-07')->value('id');
        $this->putJson("/api/admin/duty-logs/{$logId}", ['status' => 'Belum piket'])->assertStatus(422);
        $this->putJson("/api/admin/duty-logs/{$logId}", ['status' => 'Tidak piket'])->assertOk();
        $this->assertDatabaseHas('duty_logs', ['duty_date' => '2026-11-28', 'status' => 'Belum diabsen']);

        Carbon::setTestNow();
    }

    public function test_database_cache_invalidation_and_no_store_headers(): void
    {
        Config::set('cache.default', 'database');

        $admin = $this->createAdmin();
        $this->actingAs($admin, 'admin');

        $andi = Student::create(['absent_number' => 1, 'name' => 'Andi', 'gender' => 'L', 'status' => 'Aktif']);
        $bunga = Student::create(['absent_number' => 2, 'name' => 'Bunga', 'gender' => 'P', 'status' => 'Aktif']);
        $group = ScheduleGroup::create(['day' => 'Jumat', 'group_name' => 'Kelompok Jumat', 'duty_time' => '07:00:00', 'status' => 'Aktif']);
        ScheduleMember::create(['schedule_group_id' => $group->id, 'student_id' => $andi->id, 'role' => 'Ketua']);
        ScheduleMember::create(['schedule_group_id' => $group->id, 'student_id' => $bunga->id, 'role' => 'Anggota']);

        $log = DutyLog::create([
            'student_id' => $andi->id,
            'duty_date' => '2026-12-11',
            'role' => 'Ketua',
            'status' => 'Sudah piket',
            'note' => null,
        ]);

        // 1. History cache across all 4 statuses + multiple pages/filters
        $first = $this->getJson('/api/public/history?month=12&year=2026&page=1');
        $first->assertOk()->assertJsonFragment(['id' => $log->id, 'status' => 'Sudah piket']);
        $this->assertStringContainsString('no-store', (string) $first->headers->get('Cache-Control'));

        foreach (['Tidak piket', 'Izin', 'Belum diabsen', 'Sudah piket'] as $nextStatus) {
            $this->putJson("/api/admin/duty-logs/{$log->id}", ['status' => $nextStatus])->assertOk();
            $this->getJson('/api/public/history?month=12&year=2026&page=1')
                ->assertOk()
                ->assertJsonFragment(['id' => $log->id, 'status' => $nextStatus]);
        }

        // 2. Schedule & Student cache invalidation
        $this->getJson('/api/public/schedules')->assertOk()->assertJsonPath('data.0.group_name', 'Kelompok Jumat');
        $this->postJson('/api/admin/schedules/group', [
            'day' => 'Jumat',
            'group_name' => 'Jumat Bersih',
            'duty_time' => '07:15',
            'status' => 'Aktif',
            'members' => [
                ['student_id' => $andi->id, 'role' => 'Ketua'],
                ['student_id' => $bunga->id, 'role' => 'Anggota'],
            ],
        ])->assertOk();
        $this->getJson('/api/public/schedules')->assertOk()->assertJsonPath('data.0.group_name', 'Jumat Bersih');

        // 3. Announcement cache invalidation (including expired auto-deactivation)
        $ann = Announcement::create([
            'title' => 'Info Baru',
            'content' => 'Isi',
            'end_date' => now('Asia/Jakarta')->addDay()->toDateString(),
            'status' => 'Aktif',
        ]);
        $this->getJson('/api/public/announcements')->assertOk()->assertJsonCount(1, 'data');
        $ann->update(['end_date' => now('Asia/Jakarta')->subDay()->toDateString()]);
        $this->getJson('/api/admin/announcements')->assertOk();
        $this->getJson('/api/public/announcements')->assertOk()->assertJsonCount(0, 'data');

        // 4. ClassSetting & Organization cache invalidation
        ClassSetting::create(['class_name' => 'XII IPA 1', 'school_year' => '2025/2026']);
        OrganizationMember::create(['position_key' => 'kepala_sekolah', 'position_label' => 'Kepala Sekolah', 'name' => 'Pak Lama', 'sort_order' => 1]);
        $this->getJson('/api/public/about')
            ->assertOk()
            ->assertJsonPath('data.class_setting.class_name', 'XII IPA 1')
            ->assertJsonPath('data.organization.0.name', 'Pak Lama');

        $this->putJson('/api/admin/settings/class', ['class_name' => 'XII IPA 2', 'school_year' => '2026/2027'])->assertOk();

        // Reject invalid organization position key
        $this->putJson('/api/admin/settings/organization', [
            'members' => [['position_key' => 'posisi_palsu', 'name' => 'X']],
        ])->assertStatus(422);

        // Update all 8 fixed positions and verify public cache is cleared immediately
        $orgPayload = [];
        foreach (array_keys(OrganizationMember::FIXED_POSITIONS) as $key) {
            $orgPayload[] = ['position_key' => $key, 'name' => $key === 'kepala_sekolah' ? 'Pak Baru' : ''];
        }
        $this->putJson('/api/admin/settings/organization', ['members' => $orgPayload])->assertOk();

        $this->getJson('/api/public/about')
            ->assertOk()
            ->assertJsonPath('data.class_setting.class_name', 'XII IPA 2')
            ->assertJsonPath('data.organization.0.name', 'Pak Baru')
            ->assertJsonPath('data.organization.1.name', null);
    }
}

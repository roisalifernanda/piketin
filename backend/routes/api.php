<?php

use App\Http\Controllers\Api\Admin\AnnouncementController;
use App\Http\Controllers\Api\Admin\DutyLogController;
use App\Http\Controllers\Api\Admin\ScheduleController;
use App\Http\Controllers\Api\Admin\SettingController;
use App\Http\Controllers\Api\Admin\StudentController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PublicController;
use Illuminate\Support\Facades\Route;

// Data publik (tanpa login)
Route::prefix('public')->group(function () {
    Route::get('/schedules', [PublicController::class, 'schedules']);
    Route::get('/schedules/pdf', [PublicController::class, 'downloadPdf']);
    Route::get('/history', [PublicController::class, 'history']);
    Route::get('/announcements', [PublicController::class, 'announcements']);
    Route::get('/about', [PublicController::class, 'about']);
});

// Autentikasi Admin
Route::post('/admin/login', [AuthController::class, 'login']);

// API Admin (wajib login sebagai Admin)
Route::prefix('admin')->middleware('auth:admin')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/password', [AuthController::class, 'changePassword']);

    Route::get('/schedules', [ScheduleController::class, 'index']);
    Route::get('/schedules/form-meta', [ScheduleController::class, 'formMeta']);
    Route::post('/schedules/group', [ScheduleController::class, 'saveGroup']);
    Route::delete('/schedules/members/{member}', [ScheduleController::class, 'destroyMember']);

    Route::get('/students', [StudentController::class, 'index']);
    Route::post('/students', [StudentController::class, 'store']);
    Route::post('/students/bulk', [StudentController::class, 'bulkStore']);
    Route::put('/students/{student}', [StudentController::class, 'update']);
    Route::delete('/students/{student}', [StudentController::class, 'destroy']);

    Route::get('/duty-logs', [DutyLogController::class, 'index']);
    Route::get('/duty-logs/reminders', [DutyLogController::class, 'reminders']);
    Route::put('/duty-logs/{dutyLog}', [DutyLogController::class, 'update']);

    Route::get('/announcements', [AnnouncementController::class, 'index']);
    Route::post('/announcements', [AnnouncementController::class, 'store']);
    Route::put('/announcements/{announcement}', [AnnouncementController::class, 'update']);
    Route::delete('/announcements/{announcement}', [AnnouncementController::class, 'destroy']);

    Route::get('/settings', [SettingController::class, 'index']);
    Route::put('/settings/profile', [SettingController::class, 'updateProfile']);
    Route::put('/settings/class', [SettingController::class, 'updateClass']);
    Route::put('/settings/organization', [SettingController::class, 'updateOrganization']);
    Route::post('/about-items', [SettingController::class, 'storeAboutItem']);
    Route::put('/about-items/{aboutItem}', [SettingController::class, 'updateAboutItem']);
    Route::delete('/about-items/{aboutItem}', [SettingController::class, 'destroyAboutItem']);
});

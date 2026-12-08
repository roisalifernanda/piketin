<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateSchedulePdfJob;
use App\Models\AboutItem;
use App\Models\ClassSetting;
use App\Support\PiketinCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        $admin = Auth::guard('admin')->user();
        $classSetting = ClassSetting::first();
        $items = AboutItem::query()->orderBy('sort_order')->orderBy('id')->get();

        return response()->json([
            'data' => [
                'admin' => [
                    'id' => $admin->id,
                    'username' => $admin->username,
                    'display_name' => $admin->display_name,
                ],
                'class_setting' => $classSetting,
                'rules' => $items->where('type', 'aturan')->values(),
                'contacts' => $items->where('type', 'kontak')->values(),
            ],
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'display_name' => ['required', 'string', 'max:255'],
        ]);

        $admin = Auth::guard('admin')->user();
        $admin->update(['display_name' => $validated['display_name']]);

        return response()->json([
            'message' => 'Profil Admin berhasil diperbarui.',
            'admin' => [
                'id' => $admin->id,
                'username' => $admin->username,
                'display_name' => $admin->display_name,
            ],
        ]);
    }

    public function updateClass(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'class_name' => ['required', 'string', 'max:255'],
            'school_year' => ['required', 'string', 'max:50'],
        ]);

        $setting = ClassSetting::first();
        if ($setting) {
            $setting->update($validated);
        } else {
            $setting = ClassSetting::create($validated);
        }

        PiketinCache::clearAbout();
        GenerateSchedulePdfJob::dispatch();

        return response()->json([
            'message' => 'Info kelas berhasil diperbarui.',
            'data' => $setting,
        ]);
    }

    public function storeAboutItem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:aturan,kontak'],
            'text' => ['required', 'string', 'max:500'],
            'role' => ['nullable', 'string', 'max:100'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        if ($validated['type'] === 'kontak' && empty($validated['role'])) {
            return response()->json(['message' => 'Peran pengurus wajib diisi untuk kontak.'], 422);
        }

        $item = AboutItem::create([
            'type' => $validated['type'],
            'text' => $validated['text'],
            'role' => $validated['type'] === 'kontak' ? $validated['role'] : null,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        PiketinCache::clearAbout();

        return response()->json([
            'message' => 'Data halaman Tentang berhasil ditambahkan.',
            'data' => $item,
        ], 201);
    }

    public function updateAboutItem(Request $request, AboutItem $aboutItem): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'in:aturan,kontak'],
            'text' => ['required', 'string', 'max:500'],
            'role' => ['nullable', 'string', 'max:100'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        if ($validated['type'] === 'kontak' && empty($validated['role'])) {
            return response()->json(['message' => 'Peran pengurus wajib diisi untuk kontak.'], 422);
        }

        $aboutItem->update([
            'type' => $validated['type'],
            'text' => $validated['text'],
            'role' => $validated['type'] === 'kontak' ? $validated['role'] : null,
            'sort_order' => $validated['sort_order'] ?? $aboutItem->sort_order,
        ]);

        PiketinCache::clearAbout();

        return response()->json([
            'message' => 'Data halaman Tentang berhasil diperbarui.',
            'data' => $aboutItem,
        ]);
    }

    public function destroyAboutItem(AboutItem $aboutItem): JsonResponse
    {
        $aboutItem->delete();
        PiketinCache::clearAbout();

        return response()->json(['message' => 'Data halaman Tentang berhasil dihapus.']);
    }
}

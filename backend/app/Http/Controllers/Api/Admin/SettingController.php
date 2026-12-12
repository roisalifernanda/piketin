<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateSchedulePdfJob;
use App\Models\AboutItem;
use App\Models\Admin;
use App\Models\ClassSetting;
use App\Models\OrganizationMember;
use App\Support\PiketinCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class SettingController extends Controller
{
    public function index(): JsonResponse
    {
        $admin = Auth::guard('admin')->user();
        $classSetting = ClassSetting::first();
        $rules = AboutItem::query()
            ->where('type', 'aturan')
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get();

        $organization = $this->ensureAndGetOrganization();

        return response()->json([
            'data' => [
                'admin' => [
                    'id' => $admin->id,
                    'username' => $admin->username,
                    'display_name' => $admin->display_name,
                ],
                'class_setting' => $classSetting,
                'rules' => $rules,
                'organization' => $organization,
            ],
        ]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'display_name' => ['required', 'string', 'max:255'],
        ]);

        /** @var Admin $admin */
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

    public function updateOrganization(Request $request): JsonResponse
    {
        $allowedKeys = array_keys(OrganizationMember::FIXED_POSITIONS);

        $validated = $request->validate([
            'members' => ['required', 'array', 'size:'.count($allowedKeys)],
            'members.*.position_key' => ['required', 'string', Rule::in($allowedKeys)],
            'members.*.name' => ['nullable', 'string', 'max:120'],
        ], [
            'members.size' => 'Struktur organisasi harus berisi tepat 8 posisi tetap.',
            'members.*.position_key.in' => 'Posisi struktur organisasi tidak valid.',
            'members.*.name.max' => 'Nama maksimal 120 karakter.',
        ]);

        $keys = collect($validated['members'])->pluck('position_key');
        if ($keys->unique()->count() !== count($allowedKeys)) {
            return response()->json(['message' => 'Setiap posisi organisasi harus muncul tepat satu kali.'], 422);
        }

        DB::transaction(function () use ($validated) {
            foreach ($validated['members'] as $row) {
                $meta = OrganizationMember::FIXED_POSITIONS[$row['position_key']];
                $name = isset($row['name']) ? trim($row['name']) : '';

                OrganizationMember::updateOrCreate(
                    ['position_key' => $row['position_key']],
                    [
                        'position_label' => $meta['label'],
                        'name' => $name !== '' ? $name : null,
                        'sort_order' => $meta['sort_order'],
                    ]
                );
            }
        });

        PiketinCache::clearAbout();

        return response()->json([
            'message' => 'Struktur organisasi berhasil diperbarui.',
            'data' => $this->ensureAndGetOrganization(),
        ]);
    }

    public function storeAboutItem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['sometimes', 'in:aturan'],
            'text' => ['required', 'string', 'max:500'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $item = AboutItem::create([
            'type' => 'aturan',
            'text' => $validated['text'],
            'role' => null,
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        PiketinCache::clearAbout();

        return response()->json([
            'message' => 'Aturan piket berhasil ditambahkan.',
            'data' => $item,
        ], 201);
    }

    public function updateAboutItem(Request $request, AboutItem $aboutItem): JsonResponse
    {
        $validated = $request->validate([
            'text' => ['required', 'string', 'max:500'],
            'sort_order' => ['sometimes', 'integer', 'min:0'],
        ]);

        $aboutItem->update([
            'text' => $validated['text'],
            'sort_order' => $validated['sort_order'] ?? $aboutItem->sort_order,
        ]);

        PiketinCache::clearAbout();

        return response()->json([
            'message' => 'Aturan piket berhasil diperbarui.',
            'data' => $aboutItem,
        ]);
    }

    public function destroyAboutItem(AboutItem $aboutItem): JsonResponse
    {
        $aboutItem->delete();
        PiketinCache::clearAbout();

        return response()->json(['message' => 'Aturan piket berhasil dihapus.']);
    }

    private function ensureAndGetOrganization()
    {
        foreach (OrganizationMember::FIXED_POSITIONS as $key => $meta) {
            OrganizationMember::firstOrCreate(
                ['position_key' => $key],
                [
                    'position_label' => $meta['label'],
                    'name' => null,
                    'sort_order' => $meta['sort_order'],
                ]
            );
        }

        return OrganizationMember::query()
            ->orderBy('sort_order')
            ->get(['id', 'position_key', 'position_label', 'name', 'sort_order']);
    }
}

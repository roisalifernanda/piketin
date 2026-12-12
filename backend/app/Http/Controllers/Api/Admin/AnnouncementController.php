<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use App\Support\PiketinCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AnnouncementController extends Controller
{
    public function index(): JsonResponse
    {
        $expired = Announcement::query()
            ->where('status', 'Aktif')
            ->whereDate('end_date', '<', now('Asia/Jakarta')->toDateString())
            ->update(['status' => 'Nonaktif']);

        if ($expired > 0) {
            PiketinCache::clearAnnouncements();
        }

        $items = Announcement::query()
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->get();

        return response()->json(['data' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'end_date' => ['required', 'date'],
        ]);

        $status = $validated['end_date'] < now('Asia/Jakarta')->toDateString() ? 'Nonaktif' : 'Aktif';

        $announcement = Announcement::create([
            'title' => $validated['title'],
            'content' => $validated['content'],
            'end_date' => $validated['end_date'],
            'status' => $status,
        ]);

        PiketinCache::clearAnnouncements();

        return response()->json([
            'message' => 'Pengumuman berhasil ditambahkan.',
            'data' => $announcement,
        ], 201);
    }

    public function update(Request $request, Announcement $announcement): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'content' => ['required', 'string'],
            'end_date' => ['required', 'date'],
            'status' => ['sometimes', 'in:Aktif,Nonaktif'],
        ]);

        $status = $validated['status'] ?? $announcement->status;
        if ($validated['end_date'] < now('Asia/Jakarta')->toDateString()) {
            if (($validated['status'] ?? null) === 'Aktif') {
                return response()->json([
                    'message' => 'Tanggal berakhir sudah lewat. Ubah tanggal berakhir ke hari ini atau setelahnya untuk mengaktifkan.',
                ], 422);
            }
            $status = 'Nonaktif';
        }

        $announcement->update([
            'title' => $validated['title'],
            'content' => $validated['content'],
            'end_date' => $validated['end_date'],
            'status' => $status,
        ]);

        PiketinCache::clearAnnouncements();

        return response()->json([
            'message' => 'Pengumuman berhasil diperbarui.',
            'data' => $announcement,
        ]);
    }

    public function destroy(Announcement $announcement): JsonResponse
    {
        $announcement->delete();
        PiketinCache::clearAnnouncements();

        return response()->json(['message' => 'Pengumuman berhasil dihapus.']);
    }
}

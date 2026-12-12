<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateSchedulePdfJob;
use App\Jobs\ImportStudentsJob;
use App\Models\Student;
use App\Support\PiketinCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class StudentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $search = trim((string) $request->query('search', ''));

        $students = Student::query()
            ->when($search !== '', fn ($q) => $q->where('name', 'like', "%{$search}%"))
            ->orderBy('absent_number')
            ->get();

        return response()->json(['data' => $students]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'absent_number' => ['required', 'integer', 'min:1', 'unique:students,absent_number'],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'status' => ['sometimes', 'in:Aktif,Nonaktif'],
        ]);

        $student = Student::create([
            'absent_number' => $validated['absent_number'],
            'name' => $validated['name'],
            'gender' => $validated['gender'],
            'status' => $validated['status'] ?? 'Aktif',
        ]);

        PiketinCache::clearSchedules();

        return response()->json([
            'message' => 'Siswa berhasil ditambahkan.',
            'data' => $student,
        ], 201);
    }

    public function bulkStore(Request $request): JsonResponse
    {
        $rows = [];

        if ($request->has('raw_text')) {
            $request->validate(['raw_text' => ['required', 'string']]);
            $lines = preg_split('/\r\n|\r|\n/', trim((string) $request->input('raw_text')));

            foreach ($lines as $index => $line) {
                $line = trim($line);
                if ($line === '') {
                    continue;
                }

                $parts = preg_split('/\t|;|,/', $line);
                if (count($parts) < 3) {
                    return response()->json([
                        'message' => 'Baris '.($index + 1).' tidak valid. Format: nomor absen, nama, jenis kelamin (L/P).',
                    ], 422);
                }

                $absent = trim($parts[0]);
                $name = trim($parts[1]);
                $gender = strtoupper(trim($parts[2]));

                if (! ctype_digit($absent) || (int) $absent < 1 || $name === '' || ! in_array($gender, ['L', 'P'], true)) {
                    return response()->json([
                        'message' => 'Baris '.($index + 1).' tidak valid. Pastikan nomor absen angka, nama terisi, dan jenis kelamin L atau P.',
                    ], 422);
                }

                $rows[] = [
                    'absent_number' => (int) $absent,
                    'name' => $name,
                    'gender' => $gender,
                ];
            }
        } else {
            $validated = $request->validate([
                'students' => ['required', 'array', 'min:1'],
                'students.*.absent_number' => ['required', 'integer', 'min:1'],
                'students.*.name' => ['required', 'string', 'max:255'],
                'students.*.gender' => ['required', 'in:L,P'],
            ]);
            $rows = $validated['students'];
        }

        if ($rows === []) {
            return response()->json(['message' => 'Tidak ada data siswa untuk diproses.'], 422);
        }

        ImportStudentsJob::dispatch($rows);

        return response()->json([
            'message' => count($rows).' data siswa masuk antrean untuk disimpan.',
            'queued_count' => count($rows),
        ], 202);
    }

    public function update(Request $request, Student $student): JsonResponse
    {
        $validated = $request->validate([
            'absent_number' => ['required', 'integer', 'min:1', Rule::unique('students', 'absent_number')->ignore($student->id)],
            'name' => ['required', 'string', 'max:255'],
            'gender' => ['required', 'in:L,P'],
            'status' => ['required', 'in:Aktif,Nonaktif'],
        ]);

        $student->update($validated);

        PiketinCache::clearSchedules();
        PiketinCache::clearHistory();
        GenerateSchedulePdfJob::dispatch();

        return response()->json([
            'message' => 'Data siswa berhasil diperbarui.',
            'data' => $student,
        ]);
    }

    public function destroy(Student $student): JsonResponse
    {
        $student->delete();

        PiketinCache::clearSchedules();
        PiketinCache::clearHistory();
        GenerateSchedulePdfJob::dispatch();

        return response()->json([
            'message' => 'Siswa beserta jadwal dan riwayatnya berhasil dihapus.',
        ]);
    }
}

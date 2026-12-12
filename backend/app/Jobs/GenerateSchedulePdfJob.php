<?php

namespace App\Jobs;

use App\Models\ClassSetting;
use App\Models\ScheduleGroup;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Storage;

class GenerateSchedulePdfJob implements ShouldQueue
{
    use Queueable;

    public const STORAGE_PATH = 'jadwal-piket.pdf';

    public function handle(): void
    {
        $groups = ScheduleGroup::query()
            ->where('status', 'Aktif')
            ->whereIn('day', ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'])
            ->with(['members' => function ($q) {
                $q->whereHas('student', fn ($sq) => $sq->where('status', 'Aktif'))
                    ->with('student:id,absent_number,name,status')
                    ->orderByRaw("CASE role WHEN 'Ketua' THEN 1 ELSE 2 END")
                    ->orderBy('id');
            }])
            ->orderByRaw(ScheduleGroup::DAY_ORDER_SQL)
            ->get();

        $classSetting = ClassSetting::first();

        $pdf = Pdf::loadView('pdf.schedules', [
            'groups' => $groups,
            'classSetting' => $classSetting,
        ])->setPaper('a4', 'portrait');

        Storage::disk('local')->put(self::STORAGE_PATH, $pdf->output());
    }
}

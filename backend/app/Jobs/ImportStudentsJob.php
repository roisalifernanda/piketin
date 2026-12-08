<?php

namespace App\Jobs;

use App\Models\Student;
use App\Support\PiketinCache;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ImportStudentsJob implements ShouldQueue
{
    use Queueable;

    /**
     * @param  array<int, array{absent_number: int, name: string, gender: string}>  $students
     */
    public function __construct(public array $students)
    {
    }

    public function handle(): void
    {
        foreach ($this->students as $row) {
            Student::updateOrCreate(
                ['absent_number' => (int) $row['absent_number']],
                [
                    'name' => trim($row['name']),
                    'gender' => strtoupper(trim($row['gender'])),
                    'status' => 'Aktif',
                ]
            );
        }

        PiketinCache::clearSchedules();
        PiketinCache::clearHistory();
    }
}

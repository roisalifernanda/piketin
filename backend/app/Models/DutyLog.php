<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DutyLog extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'student_id',
        'duty_date',
        'task',
        'status',
        'note',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}

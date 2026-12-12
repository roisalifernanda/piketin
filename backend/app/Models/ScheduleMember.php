<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ScheduleMember extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'schedule_group_id',
        'student_id',
        'role',
    ];

    public function group(): BelongsTo
    {
        return $this->belongsTo(ScheduleGroup::class, 'schedule_group_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Student extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'absent_number',
        'name',
        'gender',
        'status',
    ];

    public function scheduleMember(): HasOne
    {
        return $this->hasOne(ScheduleMember::class);
    }

    public function dutyLogs(): HasMany
    {
        return $this->hasMany(DutyLog::class);
    }
}

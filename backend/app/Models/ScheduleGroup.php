<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ScheduleGroup extends Model
{
    public const DAY_ORDER_SQL = "CASE day WHEN 'Senin' THEN 1 WHEN 'Selasa' THEN 2 WHEN 'Rabu' THEN 3 WHEN 'Kamis' THEN 4 WHEN 'Jumat' THEN 5 WHEN 'Sabtu' THEN 6 ELSE 7 END";

    public $timestamps = false;

    protected $fillable = [
        'day',
        'group_name',
        'duty_time',
        'status',
    ];

    public function members(): HasMany
    {
        return $this->hasMany(ScheduleMember::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ClassSetting extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'class_name',
        'school_year',
    ];
}

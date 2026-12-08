<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Announcement extends Model
{
    const UPDATED_AT = null;

    protected $fillable = [
        'title',
        'content',
        'end_date',
        'status',
    ];
}

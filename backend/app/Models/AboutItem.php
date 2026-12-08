<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AboutItem extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'type',
        'text',
        'role',
        'sort_order',
    ];
}

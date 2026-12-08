<?php

use Illuminate\Support\Facades\Schedule;

Schedule::command('piketin:daily-sync')->dailyAt('00:05');

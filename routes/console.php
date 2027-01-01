<?php

use App\Models\CatExam;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command('cat:rotate-tokens', function () {
    $count = 0;
    CatExam::where('status', 'published')->each(function (CatExam $exam) use (&$count) {
        $exam->rotateToken(10);
        $count++;
    });
    $this->info("Rotated tokens for {$count} published CAT exams.");
})->purpose('Rotate CAT exam tokens every 10 minutes');

Schedule::command('cat:rotate-tokens')->everyTenMinutes();

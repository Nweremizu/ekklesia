<?php

declare(strict_types=1);

use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'active', 'has.church'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    require __DIR__.'/members.php';
    require __DIR__.'/team.php';
    require __DIR__.'/settings.php';
    require __DIR__.'/visitors.php';
});

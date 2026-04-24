<?php


use App\Http\Controllers\DashboardController;

Route::middleware(['auth', 'verified', 'has.church'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    require __DIR__.'/members.php';
});

<?php

declare(strict_types=1);

use App\Http\Controllers\InvitationController;
use App\Http\Controllers\TeamController;
use Illuminate\Support\Facades\Route;

Route::prefix('invitations')
    ->name('invitations.')
    ->group(function () {
        Route::post('/', [InvitationController::class, 'store'])
            ->middleware('permission:users.invite')
            ->name('store');
        Route::post('/{invitation}/resend', [InvitationController::class, 'resend'])
            ->middleware('permission:users.invite')
            ->name('resend');
    });

Route::prefix('team')
    ->name('team.')
    ->group(function () {
        Route::get('/', [TeamController::class, 'index'])->name('index');
        Route::patch('/{user}/role', [TeamController::class, 'updateRole'])
            ->middleware('permission:users.update')
            ->name('users.role.update');
        Route::patch('/{user}/deactivate', [TeamController::class, 'deactivate'])
            ->middleware('permission:users.update')
            ->name('users.deactivate');
    });

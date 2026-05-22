<?php

declare(strict_types=1);

use App\Http\Controllers\BulkInvitationController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\TeamController;
use App\Http\Controllers\TeamInvitationCandidateController;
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
        Route::post('/bulk', [BulkInvitationController::class, 'store'])
            ->middleware('permission:users.invite')
            ->name('bulk.store');
    });

Route::prefix('team')
    ->name('team.')
    ->group(function () {
        Route::get('/', [TeamController::class, 'index'])->name('index');
        Route::get('/invite-candidates', [TeamInvitationCandidateController::class, 'index'])
            ->middleware('permission:users.invite')
            ->name('invite-candidates.index');
        Route::patch('/{user}/role', [TeamController::class, 'updateRole'])
            ->middleware('permission:users.update')
            ->name('users.role.update');
        Route::patch('/{user}/deactivate', [TeamController::class, 'deactivate'])
            ->middleware('permission:users.update')
            ->name('users.deactivate');
    });

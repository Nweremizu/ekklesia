<?php

declare(strict_types=1);

use App\Http\Controllers\FollowUpController;
use App\Http\Controllers\VisitorPipelineController;
use Illuminate\Support\Facades\Route;

// ── Visitor Pipeline ─────────────────────────────────────────────────────
Route::prefix('visitors')
    ->name('visitors.')
    ->group(function () {
        Route::get('/pipeline', [VisitorPipelineController::class, 'index'])->name('pipeline');
        Route::post('/contacts', [VisitorPipelineController::class, 'storeContact'])->name('contacts.store');
        Route::patch('/{member}/stage', [VisitorPipelineController::class, 'updateStage'])->name('stage.update');
        Route::post('/{member}/convert', [VisitorPipelineController::class, 'convert'])->name('convert');
        Route::post('/{member}/interactions', [VisitorPipelineController::class, 'logInteraction'])->name('interactions.store');
    });

// ── Follow-up Tasks ───────────────────────────────────────────────────────
Route::prefix('follow-ups')
    ->name('follow-ups.')
    ->group(function () {
        Route::get('/', [FollowUpController::class, 'index'])->name('index');
        Route::post('/members/{member}', [FollowUpController::class, 'store'])->name('store');
        Route::put('/{followUp}', [FollowUpController::class, 'update'])->name('update');
        Route::post('/{followUp}/complete', [FollowUpController::class, 'complete'])->name('complete');
        Route::delete('/{followUp}', [FollowUpController::class, 'destroy'])->name('destroy');
    });

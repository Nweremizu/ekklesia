<?php

use App\Http\Controllers\GroupController;
use App\Http\Controllers\MemberController;
use Illuminate\Support\Facades\Route;

Route::prefix('members')
    ->name('members.')
    ->group(function () {
        Route::get('/', [MemberController::class, 'index'])->name('index');
        Route::post('/', [MemberController::class, 'store'])->name('store');
        Route::post('/bulk-destroy', [MemberController::class, 'bulkDestroy'])->name('bulk-destroy');
        Route::get('/export', [MemberController::class, 'exportMembers'])->name('export');
        Route::post('/{member}/notes', [MemberController::class, 'storeNote'])->name('notes.store');
        Route::put('/{member}/notes/{note}', [MemberController::class, 'updateNote'])->name('notes.update');
        Route::delete('/{member}/notes/{note}', [MemberController::class, 'destroyNote'])->name('notes.destroy');
        Route::get('/{member}/edit', [MemberController::class, 'edit'])->name('edit');
        Route::put('/{member}', [MemberController::class, 'update'])->name('update');
        Route::delete('/{member}', [MemberController::class, 'destroy'])->name('destroy');
        Route::get('/{member}', [MemberController::class, 'show'])->name('show');
    });


Route::prefix('groups')
    ->name('groups.')
    ->group(function () {
        Route::get('/', [GroupController::class, 'index'])->name('index');
        Route::post('/', [GroupController::class, 'store'])->name('store');
        Route::post('/bulk-destroy', [GroupController::class, 'bulkDestroy'])->name('bulk-destroy');
        Route::get('/export', [GroupController::class, 'exportGroups'])->name('export');
        Route::post('/{group}/members', [GroupController::class, 'attachMembers'])->name('members.attach');
        Route::put('/{group}/members/{member}', [GroupController::class, 'updateMemberRole'])->name('members.update');
        Route::delete('/{group}/members/{member}', [GroupController::class, 'detachMember'])->name('members.detach');
        Route::get('/{group}/edit', [GroupController::class, 'edit'])->name('edit');
        Route::put('/{group}', [GroupController::class, 'update'])->name('update');
        Route::delete('/{group}', [GroupController::class, 'destroy'])->name('destroy');
        Route::get('/{group}', [GroupController::class, 'show'])->name('show');
    });

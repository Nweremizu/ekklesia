<?php

declare(strict_types=1);

use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\FamilyController;
use App\Http\Controllers\GroupController;
use App\Http\Controllers\MemberController;
use App\Http\Controllers\MemberImportController;
use Illuminate\Support\Facades\Route;

Route::prefix('members')
    ->name('members.')
    ->group(function () {
        Route::get('/', [MemberController::class, 'index'])->name('index');
        Route::post('/', [MemberController::class, 'store'])->name('store');
        Route::post('/bulk-destroy', [MemberController::class, 'bulkDestroy'])->name('bulk-destroy');
        Route::get('/export', [MemberController::class, 'exportMembers'])->name('export');
        Route::get('/import', [MemberImportController::class, 'create'])->name('import.create');
        Route::post('/import', [MemberImportController::class, 'store'])->name('import.store')->middleware('rate.imports');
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

Route::prefix('families')
    ->name('families.')
    ->group(function () {
        Route::get('/', [FamilyController::class, 'index'])->name('index');
        Route::get('/create', [FamilyController::class, 'create'])->name('create');
        Route::post('/', [FamilyController::class, 'store'])->name('store');
        Route::post('/{family}/archive', [FamilyController::class, 'archive'])->name('archive');
        Route::post('/{family}/members', [FamilyController::class, 'attachMember'])->name('members.attach');
        Route::post('/{family}/members/store', [FamilyController::class, 'storeMember'])->name('members.store');
        Route::delete('/{family}/members/{member}', [FamilyController::class, 'detachMember'])->name('members.detach');
        Route::get('/{family}/edit', [FamilyController::class, 'edit'])->name('edit');
        Route::put('/{family}', [FamilyController::class, 'update'])->name('update');
        Route::get('/{family}', [FamilyController::class, 'show'])->name('show');
    });

Route::prefix('attendance')
    ->name('attendance.')
    ->group(function () {
        Route::get('/', [AttendanceController::class, 'index'])->name('index');
        Route::post('/services', [AttendanceController::class, 'storeService'])->name('services.store');
        Route::get('/{service}', [AttendanceController::class, 'show'])->name('show');
        Route::post('/{service}/lock-override', [AttendanceController::class, 'startLockOverride'])->name('lock-override.store');
        Route::delete('/{service}/lock-override', [AttendanceController::class, 'clearLockOverride'])->name('lock-override.destroy');
        Route::post('/{service}/records', [AttendanceController::class, 'markBulk'])->name('records.store');
        Route::put('/{service}/records/{attendance}', [AttendanceController::class, 'update'])->name('records.update');
    });

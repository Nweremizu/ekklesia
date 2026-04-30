<?php

use App\Http\Controllers\Settings\CommunicationsSettingsController;
use App\Http\Controllers\Settings\ComplianceSettingsController;
use App\Http\Controllers\Settings\DangerZoneController;
use App\Http\Controllers\Settings\EmailTemplateController;
use App\Http\Controllers\Settings\GroupSettingsController;
use App\Http\Controllers\Settings\InvitationSettingsController;
use App\Http\Controllers\Settings\LocalizationSettingsController;
use App\Http\Controllers\Settings\MembershipSettingsController;
use App\Http\Controllers\Settings\OrganizationSettingsController;
use App\Http\Controllers\Settings\RoleMatrixController;
use App\Http\Controllers\Settings\ServiceSettingsController;
use App\Http\Controllers\Settings\SettingsController;
use Illuminate\Support\Facades\Route;

Route::prefix('settings')
    ->name('settings.')
    ->middleware(['permission:settings.view'])
    ->group(function () {
        Route::get('/', [SettingsController::class, 'index'])->name('index');

        Route::get('/organization', [OrganizationSettingsController::class, 'edit'])->name('organization.edit');
        Route::get('/localization', [LocalizationSettingsController::class, 'edit'])->name('localization.edit');
        Route::get('/services', [ServiceSettingsController::class, 'edit'])->name('services.edit');
        Route::get('/membership', [MembershipSettingsController::class, 'edit'])->name('membership.edit');
        Route::get('/groups', [GroupSettingsController::class, 'edit'])->name('groups.edit');
        Route::get('/roles', [RoleMatrixController::class, 'edit'])->name('roles.edit');
        Route::get('/compliance', [ComplianceSettingsController::class, 'edit'])->name('compliance.edit');
        Route::inertia('/appearance', 'app/settings/appearance')->name('appearance.edit');

        if (config('features.communications_settings')) {
            Route::get('/communications', [CommunicationsSettingsController::class, 'edit'])->name('communications.edit');
            Route::get('/communications/templates/{template}/edit', [EmailTemplateController::class, 'edit'])->name('communications.templates.edit');
        }

        Route::middleware('permission:settings.manage')->group(function () {
            Route::put('/organization', [OrganizationSettingsController::class, 'update'])->name('organization.update');
            Route::put('/localization', [LocalizationSettingsController::class, 'update'])->name('localization.update');
            Route::put('/services', [ServiceSettingsController::class, 'update'])->name('services.update');
            Route::put('/membership', [MembershipSettingsController::class, 'update'])->name('membership.update');
            Route::put('/groups', [GroupSettingsController::class, 'update'])->name('groups.update');

            Route::put('/roles/matrix', [RoleMatrixController::class, 'update'])->name('roles.matrix.update');
            Route::post('/roles', [RoleMatrixController::class, 'store'])->name('roles.store');
            Route::delete('/roles/{role}', [RoleMatrixController::class, 'destroy'])->name('roles.destroy');
            Route::put('/invitations', [InvitationSettingsController::class, 'update'])->name('invitations.update');

            Route::put('/compliance', [ComplianceSettingsController::class, 'update'])->name('compliance.update');

            if (config('features.communications_settings')) {
                Route::put('/communications', [CommunicationsSettingsController::class, 'update'])->name('communications.update');
                Route::put('/communications/templates/{template}', [EmailTemplateController::class, 'update'])->name('communications.templates.update');
            }

            Route::middleware('password.confirm')->group(function () {
                Route::post('/danger/transfer-ownership', [DangerZoneController::class, 'transferOwnership'])->name('danger.transfer');
                Route::post('/danger/change-slug', [DangerZoneController::class, 'changeSlug'])->name('danger.change-slug');
                Route::delete('/danger/church', [DangerZoneController::class, 'delete'])->name('danger.delete');
            });

            Route::post('/danger/archive', [DangerZoneController::class, 'archive'])->name('danger.archive');
            Route::post('/danger/export', [DangerZoneController::class, 'exportAllData'])->name('danger.export');
            Route::get('/danger/exports/{exportId}/download', [DangerZoneController::class, 'downloadExport'])
                ->middleware('signed')
                ->name('danger.exports.download');
            Route::post('/danger/reset-demo-data', [DangerZoneController::class, 'resetDemo'])->name('danger.reset-demo');
        });
    });

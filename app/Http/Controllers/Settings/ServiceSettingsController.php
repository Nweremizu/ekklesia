<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Enums\AttendanceCaptureMode;
use App\Enums\AttendanceStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateServiceSettingsRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ServiceSettingsController extends Controller
{
    private const array SETTING_FIELDS = [
        'default_service_days',
        'default_service_time',
        'service_templates',
        'auto_create_recurring_services',
        'attendance_capture_mode',
        'default_no_show_status',
        'checkin_window_before_minutes',
        'checkin_window_after_minutes',
        'late_threshold_minutes',
        'require_guest_capture',
    ];

    public function edit(Request $request): Response
    {
        $church = $request->user()->church;
        Gate::authorize('view', $church);

        $setting = $church->setting()->firstOrCreate([]);
        $serviceTemplates = $setting->normalizedServiceTemplates();

        return Inertia::render('app/settings/services/edit', [
            'services' => [
                ...$setting->only([
                    'default_service_days',
                    'default_service_time',
                    'auto_create_recurring_services',
                    'attendance_capture_mode',
                    'default_no_show_status',
                    'checkin_window_before_minutes',
                    'checkin_window_after_minutes',
                    'late_threshold_minutes',
                    'require_guest_capture',
                ]),
                'service_templates' => $serviceTemplates,
            ],
            'captureModes' => AttendanceCaptureMode::values(),
            'attendanceStatuses' => AttendanceStatus::values(),
        ]);
    }

    public function update(UpdateServiceSettingsRequest $request): RedirectResponse
    {
        $church = $request->user()->church;
        Gate::authorize('update', $church);

        $validated = $request->validated();

        $attributes = array_intersect_key($validated, array_flip(self::SETTING_FIELDS));

        DB::transaction(function () use ($church, $attributes) {
            $church->setting()->updateOrCreate(
                ['church_id' => $church->getKey()],
                $attributes,
            );
        });

        return back()->with('success', 'Service defaults updated.');
    }
}

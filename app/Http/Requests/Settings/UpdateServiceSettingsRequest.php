<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Enums\AttendanceCaptureMode;
use App\Enums\AttendanceStatus;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateServiceSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->user()->church) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'default_service_days' => ['nullable', 'array'],
            'default_service_days.*' => ['integer', 'between:0,6', 'distinct'],
            'default_service_time' => ['nullable', 'date_format:H:i'],

            'service_templates' => ['nullable', 'array'],
            'service_templates.*.name' => ['required', 'string', 'max:120'],
            'service_templates.*.service_type' => ['required', 'string', 'max:120'],
            'service_templates.*.day' => ['required', 'integer', 'between:0,6'],
            'service_templates.*.time' => ['required', 'date_format:H:i'],
            'service_templates.*.duration' => ['required', 'integer', 'between:1,720'],

            'auto_create_recurring_services' => ['required', 'boolean'],
            'attendance_capture_mode' => ['required', 'string', Rule::in(AttendanceCaptureMode::values())],
            'default_no_show_status' => ['required', 'string', Rule::in(AttendanceStatus::values())],
            'checkin_window_before_minutes' => ['required', 'integer', 'between:0,720'],
            'checkin_window_after_minutes' => ['required', 'integer', 'between:0,720'],
            'late_threshold_minutes' => ['required', 'integer', 'between:0,720'],
            'require_guest_capture' => ['required', 'boolean'],
        ];
    }
}

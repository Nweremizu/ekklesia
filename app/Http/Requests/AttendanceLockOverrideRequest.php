<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Service;
use App\Services\Attendance\AttendanceLockService;
use Illuminate\Foundation\Http\FormRequest;

class AttendanceLockOverrideRequest extends FormRequest
{
    public function authorize(): bool
    {
        $service = $this->route('service');

        return $service instanceof Service
            && $this->user()?->isOwnerOf($service->church) === true;
    }

    public function rules(): array
    {
        return [
            'duration_minutes' => [
                'required',
                'integer',
                'between:'.AttendanceLockService::MIN_OVERRIDE_MINUTES.','.AttendanceLockService::MAX_OVERRIDE_MINUTES,
            ],
            'reason' => ['required', 'string', 'max:500'],
        ];
    }
}

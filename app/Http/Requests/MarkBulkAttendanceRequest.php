<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\AttendanceStatus;
use App\Enums\MembershipStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class MarkBulkAttendanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('mark', $this->route('service'));
    }

    public function rules(): array
    {
        return [
            'records' => ['required', 'array', 'min:1'],
            'records.*.member_id' => [
                'required',
                'uuid',
                'distinct',
                Rule::exists('members', 'id')->where(function ($query) {
                    $query->where('church_id', $this->user()?->church_id)
                        ->whereNull('deleted_at')
                        ->whereIn('membership_status', [
                            MembershipStatus::Active->value,
                            MembershipStatus::Inactive->value,
                            MembershipStatus::Visitor->value,
                            MembershipStatus::Prospect->value,
                        ]);
                }),
            ],
            'records.*.status' => ['nullable', Rule::in(AttendanceStatus::values())],
        ];
    }
}

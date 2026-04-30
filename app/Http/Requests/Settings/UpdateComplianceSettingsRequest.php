<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateComplianceSettingsRequest extends FormRequest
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
        $piiFields = [
            'email',
            'phone',
            'date_of_birth',
            'address',
            'city',
            'state',
            'country',
        ];

        return [
            'inactive_member_purge_days' => ['nullable', 'integer', 'between:30,3650'],
            'audit_log_retention_days' => ['required', 'integer', 'between:30,3650'],

            'pii_visibility' => ['nullable', 'array'],
            'pii_visibility.*' => ['required', 'array:field,roles'],
            'pii_visibility.*.field' => ['required', 'string', 'distinct', Rule::in($piiFields)],
            'pii_visibility.*.roles' => ['nullable', 'array'],
            'pii_visibility.*.roles.*' => [
                'uuid',
                Rule::exists('roles', 'id')->where(
                    fn ($query) => $query->where('church_id', $this->user()?->church_id),
                ),
            ],

            'cookie_banner_text' => ['nullable', 'string', 'max:1000'],
            'privacy_policy_url' => ['nullable', 'url', 'max:255'],
            'terms_url' => ['nullable', 'url', 'max:255'],
        ];
    }
}

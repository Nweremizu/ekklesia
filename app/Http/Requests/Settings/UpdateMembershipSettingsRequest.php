<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Enums\DuplicateMergeStrategy;
use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Models\ChurchSetting;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class UpdateMembershipSettingsRequest extends FormRequest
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
            'default_membership_status' => ['required', 'string', Rule::in(MembershipStatus::values())],
            'default_membership_type' => ['required', 'string', Rule::in(MembershipType::values())],

            'required_member_fields' => ['nullable', 'array'],
            'required_member_fields.*' => ['string', 'max:80', 'distinct', Rule::in(ChurchSetting::MEMBER_REQUIRED_FIELD_KEYS)],

            'custom_member_fields' => ['nullable', 'array'],
            'custom_member_fields.*.key' => ['required', 'string', 'max:50', 'distinct', 'regex:/^[a-z][a-z0-9_]*$/'],
            'custom_member_fields.*.label' => ['required', 'string', 'max:120'],
            'custom_member_fields.*.type' => ['required', 'string', Rule::in(['text', 'number', 'date', 'select', 'boolean'])],
            'custom_member_fields.*.required' => ['required', 'boolean'],
            'custom_member_fields.*.options' => ['nullable', 'array'],
            'custom_member_fields.*.options.*' => ['string', 'max:80'],

            'gdpr_consent_text' => ['nullable', 'string', 'max:5000'],
            'family_auto_link' => ['required', 'boolean'],
            'minor_age_cutoff' => ['required', 'integer', 'between:0,120'],
            'photo_on_file_required' => ['required', 'boolean'],
            'duplicate_merge_strategy' => ['required', 'string', Rule::in(DuplicateMergeStrategy::values())],
        ];
    }

    /**
     * @return array<string, string>
     */
    #[Override]
    public function messages(): array
    {
        return [
            'custom_member_fields.*.key.regex' => 'Custom field keys must start with a letter and contain only lowercase letters, numbers, and underscores.',
        ];
    }
}

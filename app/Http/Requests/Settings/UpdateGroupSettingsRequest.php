<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Enums\GroupMeetingFrequency;
use App\Enums\GroupType;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateGroupSettingsRequest extends FormRequest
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
            'default_group_type' => ['required', 'string', Rule::in(GroupType::values())],
            'group_directory_public' => ['required', 'boolean'],
            'group_join_approval_required' => ['required', 'boolean'],
            'group_max_members' => ['nullable', 'integer', 'min:1', 'max:10000'],
            'group_leader_required' => ['required', 'boolean'],
            'group_default_meeting_frequency' => ['required', 'string', Rule::in(GroupMeetingFrequency::values())],
        ];
    }
}

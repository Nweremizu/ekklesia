<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\GroupType;
use App\Enums\MembershipStatus;
use App\Models\ChurchSetting;
use App\Models\Group;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class UpdateGroupRequest extends FormRequest
{
    private ?ChurchSetting $cachedChurchSetting = null;

    public function authorize(): bool
    {
        $group = $this->route('group');

        if (! $group instanceof Group) {
            return false;
        }

        return $this->user()?->can('update', $group) ?? false;
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $setting = $this->churchSetting();
        $group = $this->route('group');

        if (! $this->filled('type')) {
            $this->merge([
                'type' => $group instanceof Group
                    ? $group->type?->value
                    : ($setting?->default_group_type ?? ChurchSetting::GROUP_DEFAULTS['default_group_type']),
            ]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $churchId = $this->user()?->church_id;
        $group = $this->route('group');
        $groupId = $group instanceof Group ? $group->id : null;
        $leaderRule = $this->churchSetting()?->group_leader_required ? 'required' : 'nullable';

        return [
            'name' => ['required', 'string', 'max:150'],
            'type' => ['required', 'string', Rule::in(GroupType::values())],
            'description' => ['nullable', 'string', 'max:2000'],
            'leader_id' => [
                $leaderRule,
                'uuid',
                Rule::exists('members', 'id')->where(
                    fn ($query) => $query->where('church_id', $churchId)
                        ->where('membership_status', MembershipStatus::Active),
                ),
            ],
            'parent_group_id' => [
                'nullable',
                'uuid',
                'not_in:'.($groupId ?? ''),
                Rule::exists('groups', 'id')->where(
                    fn ($query) => $query->where('church_id', $churchId),
                ),
            ],
            'is_active' => ['nullable', 'boolean'],
            'meeting_day' => ['nullable', 'string', 'max:20'],
            'meeting_time' => ['nullable', 'date_format:H:i'],
            'meeting_location' => ['nullable', 'string', 'max:200'],
        ];
    }

    /**
     * @return array<string, string>
     */
    #[Override]
    public function messages(): array
    {
        return [
            'parent_group_id.not_in' => 'A group cannot be its own parent.',
        ];
    }

    private function churchSetting(): ?ChurchSetting
    {
        if ($this->cachedChurchSetting instanceof ChurchSetting) {
            return $this->cachedChurchSetting;
        }

        $church = $this->user()?->church;

        if (! $church) {
            return null;
        }

        $this->cachedChurchSetting = $church->setting()->firstOrCreate([]);

        return $this->cachedChurchSetting;
    }
}

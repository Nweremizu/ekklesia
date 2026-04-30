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

class StoreGroupRequest extends FormRequest
{
    private ?ChurchSetting $cachedChurchSetting = null;

    public function authorize(): bool
    {
        return $this->user()?->can('create', Group::class) ?? false;
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $setting = $this->churchSetting();

        if (! $this->filled('type')) {
            $this->merge([
                'type' => $setting?->default_group_type ?? ChurchSetting::GROUP_DEFAULTS['default_group_type'],
            ]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $churchId = $this->user()?->church_id;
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

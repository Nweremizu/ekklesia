<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Models\ChurchSetting;
use App\Models\Member;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class StoreMemberRequest extends FormRequest
{
    private ?ChurchSetting $cachedChurchSetting = null;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('create', Member::class) ?? false;
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $setting = $this->churchSetting();

        $this->merge([
            'membership_status' => $this->filled('membership_status')
                ? $this->input('membership_status')
                : ($setting?->default_membership_status ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_status']),
            'membership_type' => $this->filled('membership_type')
                ? $this->input('membership_type')
                : ($setting?->default_membership_type ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_type']),
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $requiredFields = $this->requiredMemberFields();

        $emailRule = $this->isFieldRequired('email', $requiredFields) ? 'required' : 'nullable';
        $phoneRule = $this->isFieldRequired('phone', $requiredFields) ? 'required' : 'nullable';
        $genderRule = $this->isFieldRequired('gender', $requiredFields) ? 'required' : 'nullable';
        $dateOfBirthRule = $this->isFieldRequired('date_of_birth', $requiredFields) ? 'required' : 'nullable';
        $addressRule = $this->isFieldRequired('address', $requiredFields) ? 'required' : 'nullable';
        $familyRule = $this->isFieldRequired('family', $requiredFields) ? 'required' : 'nullable';

        return [
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'middle_name' => ['nullable', 'string', 'max:100'],
            'email' => [$emailRule, 'email', 'max:255'],
            'phone' => [$phoneRule, 'string', 'max:30'],
            'gender' => [$genderRule, 'string', 'in:male,female,other'],
            'address' => [$addressRule, 'string', 'max:500'],
            'date_of_birth' => [$dateOfBirthRule, 'date'],
            'membership_status' => ['required', 'string', Rule::in(MembershipStatus::values())],
            'membership_type' => ['required', 'string', Rule::in(MembershipType::values())],
            'family_id' => [
                $familyRule,
                'uuid',
                Rule::exists('families', 'id')->where(
                    fn ($query) => $query->where('church_id', $this->user()?->church_id),
                ),
            ],
            'joined_at' => ['nullable', 'date'],
        ];
    }

    /**
     * @return list<string>
     */
    private function requiredMemberFields(): array
    {
        $requiredFields = $this->churchSetting()?->required_member_fields;

        if (! is_array($requiredFields)) {
            return [];
        }

        return array_values(array_filter($requiredFields, is_string(...)));
    }

    private function isFieldRequired(string $field, array $requiredFields): bool
    {
        return in_array($field, $requiredFields, true);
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

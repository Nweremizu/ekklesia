<?php

namespace App\Http\Requests;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Models\ChurchSetting;
use App\Models\Member;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMemberRequest extends FormRequest
{
    private ?ChurchSetting $cachedChurchSetting = null;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $member = $this->route('member');

        if (! $member instanceof Member) {
            return false;
        }

        return $this->user()?->can('update', $member) ?? false;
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
            'city' => ['nullable', 'string', 'max:120'],
            'state' => ['nullable', 'string', 'max:120'],
            'address' => [$addressRule, 'string', 'max:500'],
            'date_of_birth' => [$dateOfBirthRule, 'date'],
            'membership_status' => ['required', 'string', Rule::in(MembershipStatus::values())],
            'membership_type' => ['required', 'string', Rule::in(MembershipType::values())],
            'joined_at' => ['nullable', 'date'],
            'family_id' => [
                $familyRule,
                'uuid',
                Rule::exists('families', 'id')->where(
                    fn($query) => $query->where('church_id', $this->user()?->church_id),
                ),
            ],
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

        return array_values(array_filter($requiredFields, static fn($field): bool => is_string($field)));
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

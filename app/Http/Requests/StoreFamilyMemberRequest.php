<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFamilyMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('family')) ?? false;
    }

    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100'],
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::unique('members', 'email')->where(
                    fn ($query) => $query
                        ->where('church_id', $this->user()?->church_id)
                        ->whereNull('deleted_at'),
                ),
            ],
            'phone' => ['nullable', 'string', 'max:40'],
            'membership_status' => ['required', Rule::in(MembershipStatus::values())],
            'membership_type' => ['required', Rule::in(MembershipType::values())],
            'joined_at' => ['nullable', 'date'],
            'make_head' => ['nullable', 'boolean'],
        ];
    }
}

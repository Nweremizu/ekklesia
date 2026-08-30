<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\MembershipType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ConvertToMemberRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'membership_type' => ['required', 'string', Rule::in(MembershipType::values())],
            'joined_at' => ['nullable', 'date'],
        ];
    }
}

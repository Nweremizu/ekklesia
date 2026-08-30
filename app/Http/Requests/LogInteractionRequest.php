<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\FollowUpType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LogInteractionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'type' => ['required', 'string', Rule::in(FollowUpType::values())],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }
}

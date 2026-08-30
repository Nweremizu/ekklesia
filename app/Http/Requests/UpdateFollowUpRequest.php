<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Enums\FollowUpPriority;
use App\Enums\FollowUpStatus;
use App\Enums\FollowUpType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateFollowUpRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'type' => ['nullable', 'string', Rule::in(FollowUpType::values())],
            'priority' => ['nullable', 'string', Rule::in(FollowUpPriority::values())],
            'status' => ['nullable', 'string', Rule::in(FollowUpStatus::values())],
            'subject' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'due_date' => ['nullable', 'date'],
            'assigned_to' => [
                'nullable',
                'uuid',
                Rule::exists('users', 'id')->where('church_id', $this->user()?->church_id),
            ],
        ];
    }
}

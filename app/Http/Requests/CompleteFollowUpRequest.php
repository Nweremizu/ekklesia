<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class CompleteFollowUpRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'outcome_notes' => ['nullable', 'string', 'max:5000'],
        ];
    }
}

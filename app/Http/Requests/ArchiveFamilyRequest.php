<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ArchiveFamilyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('archive', $this->route('family')) ?? false;
    }

    public function rules(): array
    {
        return [
            'keep_members_active' => ['nullable', 'boolean'],
            'archive_note' => ['nullable', 'string', 'max:500'],
        ];
    }
}

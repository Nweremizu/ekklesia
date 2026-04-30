<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AttachFamilyMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('family')) ?? false;
    }

    public function rules(): array
    {
        return [
            'member_id' => [
                'required',
                'uuid',
                Rule::exists('members', 'id')->where(function ($query): void {
                    $query
                        ->where('church_id', $this->user()?->church_id)
                        ->whereNull('deleted_at');
                }),
            ],
            'replace_existing_family' => ['nullable', 'boolean'],
            'make_head' => ['nullable', 'boolean'],
        ];
    }
}

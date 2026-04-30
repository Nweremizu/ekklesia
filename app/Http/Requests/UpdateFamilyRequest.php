<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Validation\Rule;

class UpdateFamilyRequest extends StoreFamilyRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->route('family')) ?? false;
    }

    public function rules(): array
    {
        return [
            ...parent::rules(),
            'head_id' => [
                'nullable',
                'uuid',
                Rule::exists('members', 'id')->where(function ($query): void {
                    $query
                        ->where('church_id', $this->user()?->church_id)
                        ->where('family_id', $this->route('family')?->id);
                }),
            ],
        ];
    }
}

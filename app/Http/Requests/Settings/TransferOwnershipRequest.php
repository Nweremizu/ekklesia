<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TransferOwnershipRequest extends FormRequest
{
    public function authorize(): bool
    {
        $church = $this->user()?->church;

        return $church !== null
            && ($this->user()?->can('transferOwnership', $church) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $currentSlug = $this->user()?->church?->slug;

        return [
            'new_owner_id' => [
                'required',
                'uuid',
                Rule::notIn([$this->user()?->id]),
                Rule::exists('users', 'id')->where(
                    fn ($query) => $query->where('church_id', $this->user()?->church_id),
                ),
            ],
            'confirm_slug' => ['required', 'string', Rule::in([$currentSlug])],
        ];
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DeleteChurchRequest extends FormRequest
{
    public function authorize(): bool
    {
        $church = $this->user()?->church;

        return $church !== null
            && ($this->user()?->can('delete', $church) ?? false);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $currentSlug = $this->user()?->church?->slug;

        return [
            'confirm_slug' => ['required', 'string', Rule::in([$currentSlug])],
            'acknowledge' => ['required', 'accepted'],
        ];
    }
}

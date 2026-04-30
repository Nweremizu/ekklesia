<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class ChangeSlugRequest extends FormRequest
{
    public function authorize(): bool
    {
        $church = $this->user()?->church;

        return $church !== null
            && ($this->user()?->can('delete', $church) ?? false);
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $this->merge([
            'slug' => str((string) $this->input('slug'))->lower()->trim('/')->toString(),
            'confirm_current_slug' => trim((string) $this->input('confirm_current_slug')),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $church = $this->user()?->church;
        $currentSlug = $church?->slug;

        return [
            'slug' => [
                'required',
                'string',
                'alpha_dash',
                'min:3',
                'max:120',
                'different:confirm_current_slug',
                Rule::unique('churches', 'slug')->ignore($church?->id),
            ],
            'confirm_current_slug' => ['required', 'string', Rule::in([$currentSlug])],
        ];
    }
}

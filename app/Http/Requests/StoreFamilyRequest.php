<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\Family;
use Illuminate\Foundation\Http\FormRequest;
use Override;

class StoreFamilyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Family::class) ?? false;
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $this->normalizePayload();
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'preferred_salutation' => ['nullable', 'string', 'max:120'],
            'primary_phone' => ['nullable', 'string', 'max:50'],
            'primary_email' => ['nullable', 'email', 'max:255'],
            'address_line_one' => ['nullable', 'string', 'max:255'],
            'address_line_two' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:120'],
            'state' => ['nullable', 'string', 'max:120'],
            'country' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:5000'],
            'tags' => ['nullable', 'array'],
            'tags.*' => ['string', 'max:50'],
        ];
    }

    protected function normalizePayload(): void
    {
        $stringFields = [
            'name',
            'preferred_salutation',
            'primary_phone',
            'primary_email',
            'address_line_one',
            'address_line_two',
            'city',
            'state',
            'country',
        ];

        foreach ($stringFields as $field) {
            $value = $this->input($field);

            if (is_string($value)) {
                $this->merge([$field => trim($value) ?: null]);
            }
        }

        $notes = $this->input('notes');

        if (is_string($notes)) {
            $this->merge(['notes' => trim($notes) ?: null]);
        }

        $tags = $this->input('tags');

        if (is_string($tags)) {
            $this->merge([
                'tags' => collect(explode(',', $tags))
                    ->map(static fn (string $tag): string => trim($tag))
                    ->filter()
                    ->unique()
                    ->values()
                    ->all(),
            ]);
        }
    }
}

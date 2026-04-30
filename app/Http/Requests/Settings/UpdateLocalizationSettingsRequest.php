<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Enums\TimeFormat;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class UpdateLocalizationSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->user()->church) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'timezone' => ['required', 'string', Rule::in(timezone_identifiers_list())],
            'currency' => ['required', 'string', 'size:3'],

            'date_format' => ['required', 'string', Rule::in([
                'Y-m-d', 'd/m/Y', 'm/d/Y', 'd M Y', 'M d, Y',
            ])],
            'time_format' => ['required', 'string', Rule::in(TimeFormat::values())],
            'first_day_of_week' => ['required', 'integer', 'between:0,6'],
            'locale' => ['required', 'string', Rule::in(['en', 'fr', 'es', 'pt'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    #[Override]
    public function messages(): array
    {
        return [
            'currency.size' => 'Currency must be a 3-letter ISO code (e.g. USD, EUR, NGN).',
            'first_day_of_week.between' => 'First day of week must be 0 (Sunday) through 6 (Saturday).',
        ];
    }
}

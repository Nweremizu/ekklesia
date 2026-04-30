<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Models\ChurchEmailTemplate;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateEmailTemplateRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();

        if ($user === null) {
            return false;
        }

        /** @var ChurchEmailTemplate|null $template */
        $template = $this->route('template');

        if ($template === null || $template->church_id !== $user->church_id) {
            return false;
        }

        return $user->can('update', $user->church);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'subject' => ['required', 'string', 'max:255'],
            'body_html' => ['required', 'string', 'max:50000'],
            'is_active' => ['required', 'boolean'],
        ];
    }
}

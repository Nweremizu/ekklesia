<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Permissions\DefaultRoles;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Override;

class StoreCustomRoleRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->user()->church) ?? false;
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        if ($this->has('name')) {
            $this->merge([
                'name' => trim((string) $this->input('name')),
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:80',
                Rule::notIn([DefaultRoles::ADMIN, DefaultRoles::STAFF]),
                Rule::unique('roles', 'name')->where(
                    fn ($query) => $query->where('church_id', $this->user()?->church_id),
                ),
            ],
        ];
    }
}

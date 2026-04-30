<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Permissions\Permission;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateRoleMatrixRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->can('update', $this->user()->church) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'roles' => ['required', 'array', 'min:1'],
            'roles.*' => ['required', 'array:id,permissions'],
            'roles.*.id' => [
                'required',
                'uuid',
                'distinct',
                Rule::exists('roles', 'id')->where(
                    fn ($query) => $query->where('church_id', $this->user()?->church_id),
                ),
            ],
            'roles.*.permissions' => ['nullable', 'array'],
            'roles.*.permissions.*' => [
                'string',
                'distinct',
                Rule::in([...Permission::values(), Permission::SUPER]),
            ],
        ];
    }
}

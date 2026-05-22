<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Permissions\Permission;
use Illuminate\Foundation\Http\FormRequest;
use Override;

class SearchInviteCandidatesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission(Permission::USERS_INVITE) ?? false;
    }

    public function rules(): array
    {
        return [
            'query' => ['nullable', 'string', 'max:120'],
            'limit' => ['nullable', 'integer', 'between:1,30'],
        ];
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $query = trim((string) $this->input('query'));

        $this->merge([
            'query' => $query,
            'limit' => (int) ($this->input('limit') ?: 20),
        ]);
    }
}

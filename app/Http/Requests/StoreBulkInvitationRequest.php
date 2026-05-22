<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Permissions\Permission;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Override;

class StoreBulkInvitationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission(Permission::USERS_INVITE) ?? false;
    }

    public function rules(): array
    {
        $churchId = $this->user()?->church_id;

        return [
            'assignment_mode' => ['required', Rule::in(['shared', 'per_user'])],
            'default_role_id' => [
                'nullable',
                'uuid',
                Rule::exists('roles', 'id')->where(
                    fn ($query) => $query->where('church_id', $churchId),
                ),
            ],
            'note' => ['nullable', 'string', 'max:500'],
            'invites' => ['required', 'array', 'min:1', 'max:250'],
            'invites.*.member_id' => [
                'nullable',
                'uuid',
                Rule::exists('members', 'id')->where(
                    fn ($query) => $query->where('church_id', $churchId),
                ),
            ],
            'invites.*.email' => ['required', 'email', 'max:255'],
            'invites.*.role_id' => [
                Rule::requiredIf(fn (): bool => $this->string('assignment_mode')->toString() === 'per_user'),
                'nullable',
                'uuid',
                Rule::exists('roles', 'id')->where(
                    fn ($query) => $query->where('church_id', $churchId),
                ),
            ],
            'invites.*.note' => ['nullable', 'string', 'max:500'],
        ];
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $invites = collect($this->input('invites', []))
            ->filter(fn (mixed $invite): bool => is_array($invite))
            ->map(function (array $invite): array {
                $email = Str::lower(trim((string) ($invite['email'] ?? '')));
                $note = $invite['note'] ?? null;

                return [
                    'member_id' => $invite['member_id'] ?? null,
                    'email' => $email,
                    'role_id' => $invite['role_id'] ?? null,
                    'note' => is_string($note) && trim($note) !== ''
                        ? trim($note)
                        : null,
                ];
            })
            ->values()
            ->all();

        $note = $this->input('note');

        $this->merge([
            'assignment_mode' => $this->input('assignment_mode', 'shared'),
            'default_role_id' => $this->input('default_role_id') ?: null,
            'note' => is_string($note) && trim($note) !== ''
                ? trim($note)
                : null,
            'invites' => $invites,
        ]);
    }
}

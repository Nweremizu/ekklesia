<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Permissions\Permission;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Override;

class StoreInvitationRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()?->hasPermission(Permission::USERS_INVITE) ?? false;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $churchId = $this->user()?->church_id;

        return [
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->where(
                    fn ($query) => $query->where('church_id', $churchId),
                ),
                Rule::unique('invitations', 'email')->where(
                    fn ($query) => $query
                        ->where('church_id', $churchId)
                        ->whereNull('accepted_at')
                        ->where(function ($query): void {
                            $query->whereNull('expires_at')
                                ->orWhere('expires_at', '>', now());
                        }),
                ),
            ],
            'role_id' => [
                'nullable',
                'uuid',
                Rule::exists('roles', 'id')->where(
                    fn ($query) => $query->where('church_id', $churchId),
                ),
            ],
            'note' => ['nullable', 'string', 'max:500'],
        ];
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $email = Str::lower(trim((string) $this->input('email')));
        $note = $this->input('note');
        $normalizedNote = is_string($note) ? trim($note) : $note;

        $this->merge([
            'email' => $email,
            'note' => $normalizedNote === '' ? null : $normalizedNote,
        ]);
    }
}

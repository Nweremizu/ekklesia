<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use App\Enums\SmtpEncryption;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCommunicationsSettingsRequest extends FormRequest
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
            'mail_from_name' => ['nullable', 'string', 'max:160'],
            'mail_from_email' => ['nullable', 'email', 'max:255'],
            'mail_reply_to' => ['nullable', 'email', 'max:255'],

            'smtp_host' => ['nullable', 'string', 'max:255'],
            'smtp_port' => ['nullable', 'integer', 'between:1,65535'],
            'smtp_username' => ['nullable', 'string', 'max:255'],
            'smtp_password' => ['nullable', 'string', 'max:255'],
            'smtp_encryption' => ['nullable', 'string', Rule::in(SmtpEncryption::values())],

            // Read-only server-managed flag. Changes should come from domain verification flow.
            'sender_domain_verified' => ['prohibited'],

            'sms_sender_id' => ['nullable', 'string', 'max:11'],
            'sms_monthly_cap' => ['nullable', 'integer', 'between:0,1000000'],

            'push_notifications_enabled' => ['required', 'boolean'],
            'announcement_default_channels' => ['nullable', 'array'],
            'announcement_default_channels.*' => [
                'string',
                Rule::in(['email', 'sms', 'push']),
            ],
        ];
    }
}

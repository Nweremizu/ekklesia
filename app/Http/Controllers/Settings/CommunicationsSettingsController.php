<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Enums\SmtpEncryption;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateCommunicationsSettingsRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class CommunicationsSettingsController extends Controller
{
    private const array SETTING_FIELDS = [
        'mail_from_name',
        'mail_from_email',
        'mail_reply_to',
        'smtp_host',
        'smtp_port',
        'smtp_username',
        'smtp_password',
        'smtp_encryption',
        'sms_sender_id',
        'sms_monthly_cap',
        'push_notifications_enabled',
        'announcement_default_channels',
    ];

    public function edit(Request $request): Response
    {
        abort_unless(config('features.communications_settings'), 404);

        $church = $request->user()->church;
        Gate::authorize('view', $church);

        $setting = $church->setting()->firstOrCreate([]);

        return Inertia::render('app/settings/communications/edit', [
            'communications' => [
                'mail_from_name' => $setting->mail_from_name,
                'mail_from_email' => $setting->mail_from_email,
                'mail_reply_to' => $setting->mail_reply_to,
                'smtp_host' => $setting->smtp_host,
                'smtp_port' => $setting->smtp_port,
                'smtp_username' => $setting->smtp_username,
                'smtp_password_set' => ! empty($setting->smtp_password),
                'smtp_encryption' => $setting->smtp_encryption,
                'sender_domain_verified' => $setting->sender_domain_verified,
                'sms_sender_id' => $setting->sms_sender_id,
                'sms_monthly_cap' => $setting->sms_monthly_cap,
                'push_notifications_enabled' => $setting->push_notifications_enabled,
                'announcement_default_channels' => $setting->announcement_default_channels ?? [],
            ],
            'encryptionOptions' => SmtpEncryption::values(),
            'templates' => $church->emailTemplates()
                ->orderBy('key')
                ->get(['id', 'key', 'subject', 'is_active']),
        ]);
    }

    public function update(UpdateCommunicationsSettingsRequest $request): RedirectResponse
    {
        abort_unless(config('features.communications_settings'), 404);

        $church = $request->user()->church;
        Gate::authorize('update', $church);

        $validated = $request->validated();

        $attributes = Arr::only($validated, self::SETTING_FIELDS);

        if (($attributes['smtp_password'] ?? null) === null || ($attributes['smtp_password'] ?? null) === '') {
            unset($attributes['smtp_password']);
        }

        DB::transaction(function () use ($church, $attributes) {
            $church->setting()->updateOrCreate(
                ['church_id' => $church->getKey()],
                $attributes,
            );
        });

        return back()->with('success', 'Communications settings updated.');
    }
}

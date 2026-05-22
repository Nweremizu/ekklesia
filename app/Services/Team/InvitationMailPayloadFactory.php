<?php

declare(strict_types=1);

namespace App\Services\Team;

use App\Models\Church;
use App\Models\ChurchEmailTemplate;
use App\Models\User;
use Illuminate\Support\Str;

class InvitationMailPayloadFactory
{
    /**
     * @return array{
     *     subject:string,
     *     preview_text:string,
     *     body_html:string,
     *     church_name:string,
     *     invitee_first_name:string,
     *     inviter_name:string,
     *     accept_url:string,
     *     logo_url:string|null,
     *     primary_color:string,
     *     secondary_color:string,
     *     note:string|null
     * }
     */
    public function make(
        Church $church,
        User $inviter,
        string $email,
        string $acceptUrl,
        ?string $note = null,
    ): array {
        $template = ChurchEmailTemplate::withoutGlobalScopes()
            ->where('church_id', $church->id)
            ->where('key', 'invite')
            ->where('is_active', true)
            ->first();

        $inviteeFirstName = Str::of($email)
            ->before('@')
            ->replace(['.', '_', '-'], ' ')
            ->title()
            ->toString();

        $safeNote = $note ? e($note) : null;

        $replacements = [
            '{{ church.name }}' => $church->name,
            '{{ invitee.first_name }}' => $inviteeFirstName,
            '{{ inviter.name }}' => $inviter->name,
            '{{ invite.url }}' => $acceptUrl,
            '{{ invite.note }}' => $safeNote ?? '',
        ];

        $subjectTemplate = $template?->subject ?? "You're invited to join {{ church.name }}";
        $bodyTemplate = $template?->body_html
            ?? '<p>Hi {{ invitee.first_name }},</p><p>{{ inviter.name }} invited you to join {{ church.name }} on Ekklesia. Use the button below to accept your invitation and finish setting up your account.</p><p>If you were expecting this invite, you can continue securely from there.</p>';

        return [
            'subject' => strtr($subjectTemplate, $replacements),
            'preview_text' => sprintf(
                '%s invited you to join %s and finish creating your account.',
                $inviter->name,
                $church->name,
            ),
            'body_html' => strtr($bodyTemplate, $replacements),
            'church_name' => $church->name,
            'invitee_first_name' => $inviteeFirstName,
            'inviter_name' => $inviter->name,
            'accept_url' => $acceptUrl,
            'logo_url' => $this->absoluteAssetUrl($church->logo_url),
            'primary_color' => $this->normalizeColor($church->brand_primary_color, '#14532D'),
            'secondary_color' => $this->normalizeColor($church->brand_secondary_color, '#E8F1EC'),
            'note' => $safeNote,
        ];
    }

    private function absoluteAssetUrl(?string $assetUrl): ?string
    {
        if ($assetUrl === null || $assetUrl === '') {
            return null;
        }

        if (Str::startsWith($assetUrl, ['http://', 'https://'])) {
            return $assetUrl;
        }

        return url($assetUrl);
    }

    private function normalizeColor(?string $color, string $fallback): string
    {
        if ($color !== null && preg_match('/^#[0-9A-Fa-f]{6}$/', $color) === 1) {
            return strtoupper($color);
        }

        return $fallback;
    }
}

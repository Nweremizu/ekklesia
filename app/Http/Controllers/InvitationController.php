<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreInvitationRequest;
use App\Mail\InvitationMail;
use App\Models\Church;
use App\Models\ChurchEmailTemplate;
use App\Models\Invitation;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class InvitationController extends Controller
{
    public function store(StoreInvitationRequest $request): RedirectResponse
    {
        $user = $request->user();
        $church = $user?->church;

        if (! $user || ! $church) {
            abort(403);
        }

        $setting = $church->setting()->firstOrCreate([]);
        $email = Str::lower($request->string('email')->toString());
        $roleId = $request->input('role_id');
        $note = $request->filled('note') ? trim((string) $request->input('note')) : null;
        $expiryDays = max(1, (int) ($setting->invitation_expiry_days ?? 7));

        $invitation = DB::transaction(function () use ($church, $user, $email, $roleId, $note, $expiryDays): Invitation {
            $pendingInvitation = Invitation::query()
                ->where('church_id', $church->id)
                ->where('email', $email)
                ->whereNull('accepted_at')
                ->first();

            $payload = [
                'invited_by' => $user->id,
                'accepted_by' => null,
                'role_id' => $roleId,
                'note' => $note,
                'token' => Str::random(64),
                'expires_at' => now()->addDays($expiryDays),
                'accepted_at' => null,
            ];

            if ($pendingInvitation) {
                $pendingInvitation->forceFill($payload)->save();

                return $pendingInvitation;
            }

            return Invitation::create([
                'church_id' => $church->id,
                'email' => $email,
                ...$payload,
            ]);
        });

        $acceptUrl = route('invitations.accept', ['token' => $invitation->token]);
        $mailPayload = $this->buildInvitationEmail(
            church: $church,
            inviter: $user,
            email: $email,
            acceptUrl: $acceptUrl,
            note: $note,
        );

        Mail::to($email)->send(new InvitationMail($mailPayload));

        return back()->with('success', 'Invitation sent successfully.');
    }

    public function resend(Request $request, Invitation $invitation): RedirectResponse
    {
        $user = $request->user();
        $church = $user?->church;

        if (! $user || ! $church || $invitation->church_id !== $church->id) {
            abort(404);
        }

        if ($invitation->accepted_at) {
            throw ValidationException::withMessages([
                'invitation' => 'This invitation has already been accepted.',
            ]);
        }

        $setting = $church->setting()->firstOrCreate([]);
        $expiryDays = max(1, (int) ($setting->invitation_expiry_days ?? 7));

        $invitation->forceFill([
            'invited_by' => $user->id,
            'token' => Str::random(64),
            'expires_at' => now()->addDays($expiryDays),
        ])->save();

        $acceptUrl = route('invitations.accept', ['token' => $invitation->token]);
        $mailPayload = $this->buildInvitationEmail(
            church: $church,
            inviter: $user,
            email: $invitation->email,
            acceptUrl: $acceptUrl,
            note: $invitation->note,
        );

        Mail::to($invitation->email)->send(new InvitationMail($mailPayload));

        return back()->with('success', 'Invitation resent successfully.');
    }

    public function accept(Request $request, string $token): RedirectResponse
    {
        $invitation = Invitation::query()
            ->where('token', $token)
            ->whereNull('accepted_at')
            ->where(function ($query): void {
                $query->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->first();

        if (! $invitation) {
            return redirect()->route('register')
                ->withErrors([
                    'invitation_token' => 'This invitation link is invalid or already used.',
                ]);
        }

        return redirect()->route('register', [
            'invitation_token' => $invitation->token,
            'email' => $invitation->email,
            'church_id' => $invitation->church_id,
            'inviter_id' => $invitation->invited_by,
        ]);
    }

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
    private function buildInvitationEmail(Church $church, User $inviter, string $email, string $acceptUrl, ?string $note = null): array
    {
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

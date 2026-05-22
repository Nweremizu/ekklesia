<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreInvitationRequest;
use App\Mail\InvitationMail;
use App\Models\Invitation;
use App\Services\Team\InvitationMailPayloadFactory;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class InvitationController extends Controller
{
    public function __construct(
        private readonly InvitationMailPayloadFactory $invitationMailPayloadFactory,
    ) {}

    public function store(StoreInvitationRequest $request): RedirectResponse
    {
        $user = $request->user();
        $church = $user?->church;

        if (! $user || ! $church) {
            abort(403);
        }

        $setting = $church->resolveSetting();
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
        $mailPayload = $this->invitationMailPayloadFactory->make(
            church: $church,
            inviter: $user,
            email: $email,
            acceptUrl: $acceptUrl,
            note: $note,
        );

        Mail::to($email)->queue(new InvitationMail($mailPayload)->afterCommit());

        Log::info('Queued invitation email.', [
            'invitation_id' => $invitation->id,
            'church_id' => $church->id,
            'invited_by' => $user->id,
            'email' => $email,
            'mode' => 'single',
        ]);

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

        $setting = $church->resolveSetting();
        $expiryDays = max(1, (int) ($setting->invitation_expiry_days ?? 7));

        $invitation->forceFill([
            'invited_by' => $user->id,
            'token' => Str::random(64),
            'expires_at' => now()->addDays($expiryDays),
        ])->save();

        $acceptUrl = route('invitations.accept', ['token' => $invitation->token]);
        $mailPayload = $this->invitationMailPayloadFactory->make(
            church: $church,
            inviter: $user,
            email: $invitation->email,
            acceptUrl: $acceptUrl,
            note: $invitation->note,
        );

        Mail::to($invitation->email)->queue(new InvitationMail($mailPayload)->afterCommit());

        Log::info('Queued invitation email.', [
            'invitation_id' => $invitation->id,
            'church_id' => $church->id,
            'invited_by' => $user->id,
            'email' => $invitation->email,
            'mode' => 'resend',
        ]);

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
}

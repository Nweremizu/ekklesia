<?php

declare(strict_types=1);

namespace App\Services\Team;

use App\Mail\InvitationMail;
use App\Models\Invitation;
use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class BulkInvitationService
{
    public function __construct(
        private readonly InvitationMailPayloadFactory $mailPayloadFactory,
    ) {}

    /**
     * @param  array{
     *      assignment_mode:string,
     *      default_role_id:?string,
     *      note:?string,
     *      invites:list<array{
     *          member_id:?string,
     *          email:string,
     *          role_id:?string,
     *          note:?string
     *      }>
     *  }  $payload
     * @return array{
     *      created:int,
     *      refreshed:int,
     *      skipped:int,
     *      invalid:int,
     *      results:list<array{
     *          email:string,
     *          member_id:?string,
     *          outcome:string,
     *          message:string,
     *          invitation_id:?string
     *      }>
     *  }
     */
    public function store(User $inviter, array $payload): array
    {
        $church = $inviter->church;

        if (! $church) {
            abort(403);
        }

        $setting = $church->resolveSetting();
        $expiryDays = max(1, (int) ($setting->invitation_expiry_days ?? 7));
        $defaultRoleId = $payload['assignment_mode'] === 'shared'
            ? $payload['default_role_id']
            : null;
        $sharedNote = $payload['note'];
        $results = [];
        $mailQueue = [];
        $seenEmails = [];

        DB::transaction(function () use (
            $church,
            $inviter,
            $payload,
            $expiryDays,
            $defaultRoleId,
            $sharedNote,
            &$results,
            &$mailQueue,
            &$seenEmails,
        ): void {
            foreach ($payload['invites'] as $invite) {
                $email = Str::lower(trim($invite['email']));
                $memberId = $invite['member_id'] ?? null;
                $dedupeKey = $email;

                if (isset($seenEmails[$dedupeKey])) {
                    $results[] = [
                        'email' => $email,
                        'member_id' => $memberId,
                        'outcome' => 'skipped_duplicate',
                        'message' => 'Duplicate email in this batch.',
                        'invitation_id' => null,
                    ];

                    continue;
                }

                $seenEmails[$dedupeKey] = true;

                $resolvedRoleId = $payload['assignment_mode'] === 'per_user'
                    ? ($invite['role_id'] ?? null)
                    : $defaultRoleId;
                $resolvedNote = $invite['note'] ?? $sharedNote;

                $existingUser = User::query()
                    ->where('church_id', $church->id)
                    ->where('email', $email)
                    ->first();

                if ($existingUser) {
                    $results[] = [
                        'email' => $email,
                        'member_id' => $memberId,
                        'outcome' => 'skipped_existing_user',
                        'message' => 'User already has workspace access.',
                        'invitation_id' => null,
                    ];

                    continue;
                }

                /** @var Member|null $member */
                $member = null;

                if (is_string($memberId) && $memberId !== '') {
                    $member = Member::query()
                        ->withoutGlobalScopes()
                        ->where('church_id', $church->id)
                        ->whereKey($memberId)
                        ->first();
                }

                $pendingInvitation = Invitation::query()
                    ->where('church_id', $church->id)
                    ->where('email', $email)
                    ->whereNull('accepted_at')
                    ->first();

                $payloadData = [
                    'member_id' => $member?->id,
                    'invited_by' => $inviter->id,
                    'accepted_by' => null,
                    'role_id' => $resolvedRoleId,
                    'note' => $resolvedNote,
                    'token' => Str::random(64),
                    'expires_at' => now()->addDays($expiryDays),
                    'accepted_at' => null,
                ];

                if ($pendingInvitation) {
                    $pendingInvitation->forceFill($payloadData)->save();

                    $results[] = [
                        'email' => $email,
                        'member_id' => $member?->id,
                        'outcome' => 'refreshed',
                        'message' => 'Existing pending invitation refreshed.',
                        'invitation_id' => $pendingInvitation->id,
                    ];

                    $mailQueue[] = $pendingInvitation->fresh();

                    continue;
                }

                $invitation = Invitation::create([
                    'church_id' => $church->id,
                    'email' => $email,
                    ...$payloadData,
                ]);

                $results[] = [
                    'email' => $email,
                    'member_id' => $member?->id,
                    'outcome' => 'created',
                    'message' => 'Invitation created.',
                    'invitation_id' => $invitation->id,
                ];

                $mailQueue[] = $invitation;
            }
        });

        foreach ($mailQueue as $invitation) {
            $acceptUrl = route('invitations.accept', ['token' => $invitation->token]);
            $mailPayload = $this->mailPayloadFactory->make(
                church: $church,
                inviter: $inviter,
                email: $invitation->email,
                acceptUrl: $acceptUrl,
                note: $invitation->note,
            );

            Mail::to($invitation->email)->queue(new InvitationMail($mailPayload)->afterCommit());

            Log::info('Queued invitation email.', [
                'invitation_id' => $invitation->id,
                'church_id' => $church->id,
                'invited_by' => $inviter->id,
                'email' => $invitation->email,
                'mode' => 'bulk',
            ]);
        }

        $resultCollection = collect($results);

        return [
            'created' => $resultCollection->where('outcome', 'created')->count(),
            'refreshed' => $resultCollection->where('outcome', 'refreshed')->count(),
            'skipped' => $resultCollection->filter(
                fn (array $result): bool => str_starts_with($result['outcome'], 'skipped'),
            )->count(),
            'invalid' => $resultCollection->where('outcome', 'invalid')->count(),
            'results' => $resultCollection->values()->all(),
        ];
    }
}

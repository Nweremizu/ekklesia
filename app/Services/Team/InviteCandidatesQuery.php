<?php

declare(strict_types=1);

namespace App\Services\Team;

use App\Models\Invitation;
use App\Models\Member;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

class InviteCandidatesQuery
{
    /**
     * @return Collection<int, array{
     *     id:string,
     *     member_id:string,
     *     name:string,
     *     email:?string,
     *     identifier:?string,
     *     source:string,
     *     state:string,
     *     state_reason:?string,
     *     pending_invitation_id:?string
     * }>
     */
    public function search(string $churchId, string $query, int $limit = 20): Collection
    {
        $normalizedQuery = trim($query);

        if (mb_strlen($normalizedQuery) < 2) {
            return collect();
        }

        $members = Member::query()
            ->withoutGlobalScopes()
            ->select([
                'id',
                'church_id',
                'user_id',
                'first_name',
                'last_name',
                'email',
                'member_number',
            ])
            ->where('church_id', $churchId)
            ->whereNull('deleted_at')
            ->where(function (Builder $builder) use ($normalizedQuery): void {
                $builder
                    ->where('first_name', 'like', "%{$normalizedQuery}%")
                    ->orWhere('last_name', 'like', "%{$normalizedQuery}%")
                    ->orWhere('email', 'like', "%{$normalizedQuery}%")
                    ->orWhere('member_number', 'like', "%{$normalizedQuery}%");
            })
            ->orderByRaw(
                'case when lower(email) = ? then 0 else 1 end',
                [
                    Str::lower($normalizedQuery),
                ],
            )
            ->orderBy('first_name')
            ->orderBy('last_name')
            ->limit($limit)
            ->get();

        $normalizedEmails = $members
            ->pluck('email')
            ->filter(fn (?string $email): bool => is_string($email) && trim($email) !== '')
            ->map(fn (string $email): string => Str::lower(trim($email)))
            ->unique()
            ->values();

        $teamEmails = User::query()
            ->where('church_id', $churchId)
            ->whereIn('email', $normalizedEmails)
            ->pluck('id', 'email')
            ->mapWithKeys(fn (string $id, string $email): array => [Str::lower(trim($email)) => $id]);

        $pendingInvitations = Invitation::query()
            ->where('church_id', $churchId)
            ->whereNull('accepted_at')
            ->where(function (Builder $builder): void {
                $builder->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->whereIn('email', $normalizedEmails)
            ->get(['id', 'email'])
            ->mapWithKeys(fn (Invitation $invitation): array => [Str::lower(trim($invitation->email)) => $invitation->id]);

        return $members->map(function (Member $member) use ($pendingInvitations, $teamEmails): array {
            $email = is_string($member->email) ? Str::lower(trim($member->email)) : null;
            $state = 'selectable';
            $stateReason = null;
            $pendingInvitationId = null;

            if ($member->user_id !== null || ($email !== null && $teamEmails->has($email))) {
                $state = 'already_on_team';
                $stateReason = 'Already has workspace access.';
            } elseif ($email === null || $email === '') {
                $state = 'missing_email';
                $stateReason = 'This member does not have an email address.';
            } elseif ($pendingInvitations->has($email)) {
                $state = 'pending_invite';
                $stateReason = 'A pending invitation already exists for this email.';
                $pendingInvitationId = $pendingInvitations->get($email);
            }

            $name = trim($member->first_name.' '.$member->last_name);

            return [
                'id' => $member->id,
                'member_id' => $member->id,
                'name' => $name !== '' ? $name : ($email ?? $member->id),
                'email' => $email,
                'identifier' => $member->member_number,
                'source' => 'member',
                'state' => $state,
                'state_reason' => $stateReason,
                'pending_invitation_id' => $pendingInvitationId,
            ];
        })->values();
    }
}

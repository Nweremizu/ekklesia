<?php

declare(strict_types=1);

namespace App\Observers;

use App\Enums\MembershipStatus;
use App\Models\Group;
use App\Models\Member;

class MemberObserver
{
    /**
     * Handle the Member "updated" event.
     */
    public function updated(Member $member): void
    {
        // If status changed from Active to something else
        if ($member->wasChanged('membership_status')
            && $member->getRawOriginal('membership_status') === MembershipStatus::Active->value
            && $member->membership_status !== MembershipStatus::Active) {

            $this->cleanupGroupMemberships($member);
        }
    }

    /**
     * Handle the Member "deleted" event.
     */
    public function deleted(Member $member): void
    {
        $this->cleanupGroupMemberships($member);
    }

    /**
     * Cleanup group memberships and leadership for a member that is no longer active.
     */
    private function cleanupGroupMemberships(Member $member): void
    {
        $activeGroupIds = $member->groups()->pluck('groups.id')->all();

        if ($activeGroupIds !== []) {
            $member->groups()->updateExistingPivot(
                $activeGroupIds,
                ['left_at' => now()->toDateString()]
            );
        }

        // 2. Remove them as leader of any group
        Group::query()
            ->where('leader_id', $member->id)
            ->update(['leader_id' => null]);
    }
}

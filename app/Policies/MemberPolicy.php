<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Member;
use App\Models\User;
use App\Permissions\Permission;

class MemberPolicy
{
    /**
     * User::hasPermission() already returns true for the church owner
     * (via isChurchOwner()), so we don't need to check that here.
     *
     * The global scope on Member already filters by church_id, so if
     * a Member instance reaches a policy method it's already in-scope.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasPermission(Permission::MEMBERS_VIEW);
    }

    public function view(User $user, Member $member): bool
    {
        return $user->hasPermission(Permission::MEMBERS_VIEW);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission(Permission::MEMBERS_CREATE);
    }

    public function update(User $user, Member $member): bool
    {
        // A user can always update their own linked member profile.
        if ($user->id === $member->user_id) {
            return true;
        }

        return $user->hasPermission(Permission::MEMBERS_UPDATE);
    }

    public function delete(User $user, Member $member): bool
    {
        return $user->hasPermission(Permission::MEMBERS_DELETE);
    }

    public function restore(User $user, Member $member): bool
    {
        return $user->isChurchOwner();
    }

    public function manageNotes(User $user, Member $member): bool
    {
        return $user->hasPermission(Permission::MEMBERS_UPDATE);
    }

    public function export(User $user): bool
    {
        return $user->hasPermission(Permission::MEMBERS_EXPORT);
    }
}

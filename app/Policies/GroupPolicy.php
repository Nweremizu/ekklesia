<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Group;
use App\Models\User;
use App\Permissions\Permission;

class GroupPolicy
{
    /**
     * User::hasPermission() already returns true for the church owner.
     * The global scope on Group filters by church_id, so any Group
     * instance reaching a policy method is already in-scope.
     */
    public function viewAny(User $user): bool
    {
        return $user->hasPermission(Permission::GROUPS_VIEW);
    }

    public function view(User $user, Group $group): bool
    {
        return $user->hasPermission(Permission::GROUPS_VIEW);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission(Permission::GROUPS_CREATE);
    }

    public function update(User $user, Group $group): bool
    {
        return $user->hasPermission(Permission::GROUPS_UPDATE);
    }

    public function delete(User $user, Group $group): bool
    {
        return $user->hasPermission(Permission::GROUPS_DELETE);
    }

    public function export(User $user): bool
    {
        return $user->hasPermission(Permission::GROUPS_VIEW);
    }

    public function manageMembers(User $user, Group $group): bool
    {
        return $user->hasPermission(Permission::GROUPS_UPDATE);
    }
}

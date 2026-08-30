<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\FollowUp;
use App\Models\User;
use App\Permissions\Permission;

class FollowUpPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermission(Permission::VISITORS_VIEW);
    }

    public function view(User $user, FollowUp $followUp): bool
    {
        return $user->hasPermission(Permission::VISITORS_VIEW);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission(Permission::VISITORS_MANAGE);
    }

    public function update(User $user, FollowUp $followUp): bool
    {
        if ($followUp->assigned_to === $user->id) {
            return true;
        }

        return $user->hasPermission(Permission::VISITORS_MANAGE);
    }

    public function complete(User $user, FollowUp $followUp): bool
    {
        if ($followUp->assigned_to === $user->id) {
            return true;
        }

        return $user->hasPermission(Permission::VISITORS_MANAGE);
    }

    public function delete(User $user, FollowUp $followUp): bool
    {
        return $user->hasPermission(Permission::VISITORS_MANAGE);
    }
}

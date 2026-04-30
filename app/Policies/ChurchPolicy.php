<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Church;
use App\Models\User;
use App\Permissions\Permission;

class ChurchPolicy
{
    public function viewAny(User $user): bool
    {
        return false;
    }

    public function view(User $user, Church $church): bool
    {
        return $user->church_id === $church->id
            && $user->hasPermission(Permission::SETTINGS_VIEW);
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, Church $church): bool
    {
        return $user->church_id === $church->id
            && $user->hasPermission(Permission::SETTINGS_MANAGE);
    }

    public function delete(User $user, Church $church): bool
    {
        return $user->isOwnerOf($church);
    }

    public function restore(User $user, Church $church): bool
    {
        return $user->isOwnerOf($church);
    }

    public function forceDelete(User $user, Church $church): bool
    {
        return false;
    }

    public function transferOwnership(User $user, Church $church): bool
    {
        return $user->isOwnerOf($church);
    }
}

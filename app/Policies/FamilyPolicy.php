<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Family;
use App\Models\User;
use App\Permissions\Permission;

class FamilyPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasPermission(Permission::FAMILIES_VIEW);
    }

    public function view(User $user, Family $family): bool
    {
        return $user->hasPermission(Permission::FAMILIES_VIEW);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission(Permission::FAMILIES_CREATE);
    }

    public function update(User $user, Family $family): bool
    {
        return $user->hasPermission(Permission::FAMILIES_UPDATE);
    }

    public function archive(User $user, Family $family): bool
    {
        return $user->hasPermission(Permission::FAMILIES_ARCHIVE);
    }

    public function delete(User $user, Family $family): bool
    {
        return $this->archive($user, $family);
    }
}

<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Service;
use App\Models\User;
use App\Permissions\Permission;

class ServicePolicy
{
    public function viewAny(User $user): bool
    {
        if ($user->hasPermission(Permission::ATTENDANCE_VIEW)) {
            return true;
        }
        if ($user->hasPermission(Permission::ATTENDANCE_RECORD)) {
            return true;
        }

        return $user->hasPermission(Permission::ATTENDANCE_UPDATE);
    }

    public function view(User $user, Service $service): bool
    {
        if ($user->hasPermission(Permission::ATTENDANCE_VIEW)) {
            return true;
        }
        if ($user->hasPermission(Permission::ATTENDANCE_RECORD)) {
            return true;
        }

        return $user->hasPermission(Permission::ATTENDANCE_UPDATE);
    }

    public function create(User $user): bool
    {
        return $user->hasPermission(Permission::ATTENDANCE_RECORD);
    }

    public function update(User $user, Service $service): bool
    {
        return $user->hasPermission(Permission::ATTENDANCE_UPDATE);
    }

    public function delete(User $user, Service $service): bool
    {
        return $user->isChurchOwner();
    }

    public function mark(User $user, Service $service): bool
    {
        return $user->hasPermission(Permission::ATTENDANCE_RECORD);
    }
}

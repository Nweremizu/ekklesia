<?php

declare(strict_types=1);

namespace App\Policies;

use App\Models\Attendance;
use App\Models\User;
use App\Permissions\Permission;
use Illuminate\Auth\Access\HandlesAuthorization;

class AttendancePolicy
{
    use HandlesAuthorization;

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

    public function view(User $user, Attendance $attendance): bool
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

    public function update(User $user, Attendance $attendance): bool
    {
        return $user->hasPermission(Permission::ATTENDANCE_UPDATE);
    }

    public function delete(User $user, Attendance $attendance): bool
    {
        return $user->isChurchOwner();
    }
}

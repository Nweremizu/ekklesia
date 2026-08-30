<?php

declare(strict_types=1);

namespace App\Permissions;

/**
 * Logical grouping of permissions for UI display
 * (e.g. the role-edit screen where permissions are shown as sections).
 *
 * The enum value is the prefix used in Permission::<CASE>->value.
 */
enum PermissionGroup: string
{
    case FAMILIES = 'families';
    case MEMBERS = 'members';
    case GROUPS = 'groups';
    case EVENTS = 'events';
    case ATTENDANCE = 'attendance';
    case GIVING = 'giving';
    case FINANCE = 'finance';
    case COMMUNICATIONS = 'communications';
    case CONTENT = 'content';
    case REPORTS = 'reports';
    case USERS = 'users';
    case ROLES = 'roles';
    case SETTINGS = 'settings';
    case VISITORS = 'visitors';

    public function label(): string
    {
        return match ($this) {
            self::FAMILIES => 'Families',
            self::MEMBERS => 'Members',
            self::GROUPS => 'Groups & Ministries',
            self::EVENTS => 'Events',
            self::ATTENDANCE => 'Attendance',
            self::GIVING => 'Giving',
            self::FINANCE => 'Finance',
            self::COMMUNICATIONS => 'Communications',
            self::CONTENT => 'Content',
            self::REPORTS => 'Reports',
            self::USERS => 'Team Members',
            self::ROLES => 'Roles & Permissions',
            self::SETTINGS => 'Settings',
            self::VISITORS => 'Visitors & Pipeline',
        };
    }

    public static function forPermission(Permission $permission): self
    {
        $prefix = explode('.', $permission->value, 2)[0];

        return self::from($prefix);
    }

    /**
     * All permissions belonging to this group.
     *
     * @return array<int, Permission>
     */
    public function permissions(): array
    {
        return array_values(array_filter(
            Permission::cases(),
            fn (Permission $p): bool => str_starts_with($p->value, $this->value.'.'),
        ));
    }
}

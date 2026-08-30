<?php

declare(strict_types=1);

namespace App\Permissions;

use App\Models\Church;
use App\Models\Role;

/**
 * Default system roles seeded for every church.
 *
 * - ADMIN: full access via the '*' wildcard. Automatically inherits
 *   any new permission added to the Permission enum.
 * - STAFF: day-to-day operational access. Explicit allowlist so that
 *   newly-introduced permissions default to denied.
 *
 * Both are flagged `is_system = true`; policies should prevent
 * churches from deleting or renaming them.
 */
final class DefaultRoles
{
    public const string ADMIN = 'Admin';

    public const string STAFF = 'Staff';

    /**
     * Seed both default roles for a newly-created church.
     *
     * @return array{admin: Role, staff: Role}
     */
    public static function seedFor(Church $church): array
    {
        $admin = Role::firstOrCreate(
            ['church_id' => $church->id, 'name' => self::ADMIN],
            [
                'description' => 'Full access to every feature in the church.',
                'is_system' => true,
                'permissions' => self::adminPermissions(),

            ],
        );

        $staff = Role::firstOrCreate(
            ['church_id' => $church->id, 'name' => self::STAFF],
            [
                'description' => 'Day-to-day operational access for church staff.',
                'is_system' => true,
                'permissions' => self::staffPermissions(),
            ],
        );

        return ['admin' => $admin, 'staff' => $staff];
    }

    /**
     * @return array<int, string>
     */
    public static function adminPermissions(): array
    {
        return [Permission::SUPER];
    }

    /**
     * @return array<int, string>
     */
    public static function staffPermissions(): array
    {
        return array_map(
            static fn (Permission $p): string => $p->value,
            [
                // Families
                Permission::FAMILIES_VIEW,
                Permission::FAMILIES_CREATE,
                Permission::FAMILIES_UPDATE,
                Permission::FAMILIES_ARCHIVE,

                // Members — full CRUD but no export (often PII-sensitive)
                Permission::MEMBERS_VIEW,
                Permission::MEMBERS_CREATE,
                Permission::MEMBERS_UPDATE,

                // Groups
                Permission::GROUPS_VIEW,
                Permission::GROUPS_CREATE,
                Permission::GROUPS_UPDATE,

                // Events
                Permission::EVENTS_VIEW,
                Permission::EVENTS_CREATE,
                Permission::EVENTS_UPDATE,

                // Attendance — core day-to-day task
                Permission::ATTENDANCE_VIEW,
                Permission::ATTENDANCE_RECORD,
                Permission::ATTENDANCE_UPDATE,

                // Giving — record entries but no delete/export
                Permission::GIVING_VIEW,
                Permission::GIVING_RECORD,

                // Communications — send but not change system-wide settings
                Permission::COMMUNICATIONS_VIEW,
                Permission::COMMUNICATIONS_SEND,

                // Content
                Permission::CONTENT_VIEW,
                Permission::CONTENT_CREATE,
                Permission::CONTENT_UPDATE,

                // Reports — view only
                Permission::REPORTS_VIEW,

                // Visitor pipeline & evangelism
                Permission::VISITORS_VIEW,
                Permission::VISITORS_MANAGE,
            ],
        );
    }

    public static function isSystemRoleName(string $name): bool
    {
        return in_array($name, [self::ADMIN, self::STAFF], true);
    }
}

<?php

declare(strict_types=1);

namespace App\Permissions;

/**
 * All permissions available in the application.
 *
 * Value format: "<group>.<action>" — the dot separator lets us grant
 * domain-wide access via wildcards like "members.*" in custom roles.
 *
 * When adding a new permission:
 *   1. Add the case here.
 *   2. Map it in PermissionGroup::forPermission() / ::permissions().
 *   3. Decide whether Staff gets it by default in DefaultRoles.
 */
enum Permission: string
{
    // Families / households
    case FAMILIES_VIEW = 'families.view';
    case FAMILIES_CREATE = 'families.create';
    case FAMILIES_UPDATE = 'families.update';
    case FAMILIES_ARCHIVE = 'families.archive';

    // Members
    case MEMBERS_VIEW = 'members.view';
    case MEMBERS_CREATE = 'members.create';
    case MEMBERS_UPDATE = 'members.update';
    case MEMBERS_DELETE = 'members.delete';
    case MEMBERS_EXPORT = 'members.export';

    // Groups / ministries / small groups
    case GROUPS_VIEW = 'groups.view';
    case GROUPS_CREATE = 'groups.create';
    case GROUPS_UPDATE = 'groups.update';
    case GROUPS_DELETE = 'groups.delete';

    // Events
    case EVENTS_VIEW = 'events.view';
    case EVENTS_CREATE = 'events.create';
    case EVENTS_UPDATE = 'events.update';
    case EVENTS_DELETE = 'events.delete';

    // Attendance
    case ATTENDANCE_VIEW = 'attendance.view';
    case ATTENDANCE_RECORD = 'attendance.record';
    case ATTENDANCE_UPDATE = 'attendance.update';

    // Giving / donations
    case GIVING_VIEW = 'giving.view';
    case GIVING_RECORD = 'giving.record';
    case GIVING_UPDATE = 'giving.update';
    case GIVING_DELETE = 'giving.delete';
    case GIVING_EXPORT = 'giving.export';

    // Finance (budgets, expenses, reports)
    case FINANCE_VIEW = 'finance.view';
    case FINANCE_MANAGE = 'finance.manage';
    case FINANCE_EXPORT = 'finance.export';

    // Communications (email, SMS, announcements)
    case COMMUNICATIONS_VIEW = 'communications.view';
    case COMMUNICATIONS_SEND = 'communications.send';
    case COMMUNICATIONS_MANAGE = 'communications.manage';

    // Content (sermons, media, announcements)
    case CONTENT_VIEW = 'content.view';
    case CONTENT_CREATE = 'content.create';
    case CONTENT_UPDATE = 'content.update';
    case CONTENT_DELETE = 'content.delete';

    // Reports
    case REPORTS_VIEW = 'reports.view';
    case REPORTS_EXPORT = 'reports.export';

    // Users & invitations (team members, not church members)
    case USERS_VIEW = 'users.view';
    case USERS_INVITE = 'users.invite';
    case USERS_UPDATE = 'users.update';
    case USERS_DELETE = 'users.delete';

    // Roles & permissions
    case ROLES_VIEW = 'roles.view';
    case ROLES_MANAGE = 'roles.manage';

    // Visitor pipeline & evangelism outreach
    case VISITORS_VIEW = 'visitors.view';
    case VISITORS_MANAGE = 'visitors.manage';

    // Church settings
    case SETTINGS_VIEW = 'settings.view';
    case SETTINGS_MANAGE = 'settings.manage';

    /**
     * Wildcard granting every permission. Used by the church owner
     * and optionally by Admin-level system roles.
     */
    public const SUPER = '*';

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_map(static fn (self $p): string => $p->value, self::cases());
    }

    public function label(): string
    {
        return str(str_replace('.', ' ', $this->value))->title()->toString();
    }

    public function group(): PermissionGroup
    {
        return PermissionGroup::forPermission($this);
    }
}

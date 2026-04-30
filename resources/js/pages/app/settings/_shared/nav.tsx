import {
    Building02Icon,
    Calendar01Icon,
    Globe02Icon,
    LockIcon,
    // PaintBoardIcon,
    SendToBackIcon,
    Shield01Icon,
    UserAdd01Icon,
    UserGroupIcon,
} from '@hugeicons/core-free-icons';
import { edit as editCompliance } from '@/actions/App/Http/Controllers/Settings/ComplianceSettingsController';
import { edit as editGroups } from '@/actions/App/Http/Controllers/Settings/GroupSettingsController';
import { edit as editLocalization } from '@/actions/App/Http/Controllers/Settings/LocalizationSettingsController';
import { edit as editMembership } from '@/actions/App/Http/Controllers/Settings/MembershipSettingsController';
import { edit as editOrganization } from '@/actions/App/Http/Controllers/Settings/OrganizationSettingsController';
import { edit as editRoles } from '@/actions/App/Http/Controllers/Settings/RoleMatrixController';
import { edit as editServices } from '@/actions/App/Http/Controllers/Settings/ServiceSettingsController';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
import appearance from '@/routes/settings/appearance';
import type { NavItem } from '@/types';

export const settingsNavItems: NavItem[] = [
    // {
    //     title: 'Appearance',
    //     href: appearance.edit(),
    //     icon: PaintBoardIcon,
    // },
    {
        title: 'Organization',
        description: 'Brand, identity, and contact details',
        href: editOrganization.url(),
        icon: Building02Icon,
    },
    {
        title: 'Localization',
        description: 'Timezone, language, and regional formats',
        href: editLocalization.url(),
        icon: Globe02Icon,
    },
    {
        title: 'Services',
        description: 'Schedules, attendance, and templates',
        href: editServices.url(),
        icon: Calendar01Icon,
    },
    {
        title: 'Membership',
        description: 'Profiles, custom fields, and defaults',
        href: editMembership.url(),
        icon: UserAdd01Icon,
    },
    {
        title: 'Groups',
        description: 'Directory visibility and join rules',
        href: editGroups.url(),
        icon: UserGroupIcon,
    },
    {
        title: 'Roles & Access',
        description: 'Permissions and invitation policies',
        href: editRoles.url(),
        icon: Shield01Icon,
    },
    {
        title: 'Compliance',
        description: 'Privacy, retention, and legal settings',
        href: editCompliance.url(),
        icon: LockIcon,
    },
];

export type SettingsNavItem = NavItem;

type SettingsNavOptions = {
    communicationsSettings?: boolean;
};

export function getSettingsNavItems({
    communicationsSettings = false,
}: SettingsNavOptions = {}): SettingsNavItem[] {
    if (!communicationsSettings) {
        return settingsNavItems;
    }

    return [
        ...settingsNavItems.slice(0, 6),
        {
            title: 'Communications',
            description: 'Channels, SMTP, and templates',
            href: '/settings/communications',
            icon: SendToBackIcon,
        },
        ...settingsNavItems.slice(6),
    ];
}

import {
    CalendarCheck2,
    LayersIcon,
    Layout02Icon,
    Megaphone01Icon,
    Settings01Icon,
    UserGroupIcon,
    Users,
} from '@hugeicons/core-free-icons';
import { Link, usePage } from '@inertiajs/react';
import { index as familiesIndex } from '@/actions/App/Http/Controllers/FamilyController';
import { edit as editOrganization } from '@/actions/App/Http/Controllers/Settings/OrganizationSettingsController';
import { index as teamIndex } from '@/actions/App/Http/Controllers/TeamController';
import { index as pipelineIndex } from '@/actions/App/Http/Controllers/VisitorPipelineController';
import { NavFooter } from '@/components/layout/nav-footer';
import { NavMain } from '@/components/layout/nav-main';
import { NavUser } from '@/components/layout/nav-user';
import { AppLogo } from '@/components/logo';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { Auth, NavItem } from '@/types';

const baseNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: Layout02Icon,
    },
    {
        title: 'Families',
        href: familiesIndex.url(),
        icon: Users,
    },
    {
        title: 'Members',
        href: '/members',
        icon: UserGroupIcon,
    },
    {
        title: 'Groups',
        href: '/groups',
        icon: LayersIcon,
    },
    {
        title: 'Attendance',
        href: '/attendance',
        icon: CalendarCheck2,
    },
    {
        title: 'Outreach',
        href: pipelineIndex.url(),
        icon: Megaphone01Icon,
    },
];

export function AppSidebar() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const permissions = auth?.user?.permissions ?? [];
    const canViewSettings = permissions.some(
        (p) => p === '*' || p === 'settings.view',
    );
    const canViewTeam = permissions.some(
        (p) =>
            p === '*' ||
            p === 'users.view' ||
            p === 'users.invite' ||
            p === 'users.update' ||
            p === 'users.delete',
    );

    const mainNavItems: NavItem[] = [
        ...baseNavItems,
        ...(canViewTeam
            ? [
                  {
                      title: 'Team',
                      href: teamIndex.url(),
                      icon: Users,
                  },
              ]
            : []),
    ];

    const footerNavItems: NavItem[] = [
        ...(canViewSettings
            ? [
                  {
                      title: 'Settings',
                      href: editOrganization.url(),
                      icon: Settings01Icon,
                  },
              ]
            : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            render={<Link href={'#'} prefetch />}
                        >
                            <AppLogo
                                className="flex items-center gap-2 text-lg font-bold"
                                iconClassName="size-9!"
                            />
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}

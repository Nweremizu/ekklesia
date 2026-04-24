import {
    CalendarCheck2,
    LayersIcon,
    Layout02Icon,
    Settings01Icon,
    UserGroupIcon,
    Users,
} from '@hugeicons/core-free-icons';
import { Link, usePage } from '@inertiajs/react';
import { NavFooter } from '@/components/layout/nav-footer';
import { NavMain } from '@/components/layout/nav-main';
import { NavUser } from '@/components/layout/nav-user';
import  { AppLogo } from '@/components/logo';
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
        href :dashboard(),
        icon: Layout02Icon,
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
                      // TODO: href: teamIndex.url(),
                      href: "#",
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
                      // TODO: href: editOrganization.url(),
                      href: "#",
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
                        <SidebarMenuButton size="lg" >
                            <Link href={"#"} prefetch>
                                <AppLogo
                                    className="flex items-center gap-2 text-lg font-bold"
                                    iconClassName="size-9!"
                                />
                            </Link>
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

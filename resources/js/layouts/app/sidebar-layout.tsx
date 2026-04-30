import { usePage } from '@inertiajs/react';
import { AppContent } from '@/components/layout/app-content';
import { AppShell } from '@/components/layout/app-shell';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppSidebarHeader } from '@/components/layout/app-sidebar-header';
import { cn } from '@/lib/utils';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    const page = usePage();
    const isSettingsPage = page.component.startsWith('app/settings/');

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar" className="overflow-hidden">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <div
                    className={cn(
                        'flex flex-col gap-4',
                        isSettingsPage
                            ? 'min-h-0 flex-1 overflow-hidden'
                            : 'flex-1 overflow-y-auto',
                    )}
                >
                    {children}
                </div>
            </AppContent>
        </AppShell>
    );
}

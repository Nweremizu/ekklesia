import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import type { AppVariant } from '@/types';
import CookieConsent from '@/components/ui/CookieConsent';

type Props = {
    children: ReactNode;
    variant?: AppVariant;
};

export function AppShell({ children, variant = 'sidebar' }: Props) {
    const isOpen = usePage().props.sidebarOpen as boolean;

    if (variant === 'header') {
        return (
            <div className="flex min-h-screen w-full flex-col">{children}</div>
        );
    }

    return (
        <div className="overflow-hidden">
            <SidebarProvider defaultOpen={isOpen} className="relative h-svh">
                {children}
            </SidebarProvider>

            <CookieConsent />
        </div>
    );
}

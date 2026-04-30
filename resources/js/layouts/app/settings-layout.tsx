import { HugeiconsIcon } from '@hugeicons/react';
import { Link, usePage } from '@inertiajs/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { IsCurrentOrParentUrlFn } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import {
    getSettingsNavItems
    
} from '@/pages/app/settings/_shared/nav';
import type {SettingsNavItem} from '@/pages/app/settings/_shared/nav';
import { SectionFormFooter } from '@/pages/app/settings/_shared/section-form-footer';
import {
    SettingsFormFooterRegistryProvider,
    useActiveSettingsFormFooterEntry,
} from '@/pages/app/settings/_shared/settings-form-footer-registry';

type Props = {
    children: ReactNode;
};

export default function AppSettingsLayout({ children }: Props) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { features } = usePage().props as {
        features?: {
            communicationsSettings?: boolean;
        };
    };
    const settingsNavItems = getSettingsNavItems({
        communicationsSettings: features?.communicationsSettings ?? false,
    });

    return (
        <SettingsFormFooterRegistryProvider>
            <div className="flex min-h-0 flex-1 flex-col px-4 py-6 md:px-6">
                <div className="mx-auto grid min-h-0 w-full max-w-432 flex-1 gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-12">
                    <aside className="hidden lg:block">
                        <div className="sticky top-6 space-y-5">
                            <div className="space-y-2">
                                <p className="text-[0.72rem] font-medium tracking-widest text-muted-foreground uppercase">
                                    Settings
                                </p>
                                <p className="text-sm leading-6 text-muted-foreground">
                                    Configure your church workspace with
                                    predictable save behavior and fewer moving
                                    parts.
                                </p>
                            </div>
                            <SettingsNavigationRail
                                isCurrentOrParentUrl={isCurrentOrParentUrl}
                                items={settingsNavItems}
                            />
                        </div>
                    </aside>

                    <div className="relative flex min-h-0 min-w-0 flex-col">
                        <div className="mb-5 lg:hidden">
                            <SettingsNavigationTabs
                                isCurrentOrParentUrl={isCurrentOrParentUrl}
                                items={settingsNavItems}
                            />
                        </div>

                        <SettingsContent>{children}</SettingsContent>
                    </div>
                </div>
            </div>
        </SettingsFormFooterRegistryProvider>
    );
}

function SettingsNavigationRail({
    isCurrentOrParentUrl,
    items,
}: {
    isCurrentOrParentUrl: IsCurrentOrParentUrlFn;
    items: SettingsNavItem[];
}) {
    return (
        <nav className="space-y-1">
            <div className="space-y-1">
                {items.map((item) => (
                    <SettingsNavLink
                        key={item.title}
                        item={item}
                        active={isCurrentOrParentUrl(item.href)}
                        stacked
                    />
                ))}
            </div>
        </nav>
    );
}

function SettingsNavigationTabs({
    isCurrentOrParentUrl,
    items,
}: {
    isCurrentOrParentUrl: IsCurrentOrParentUrlFn;
    items: SettingsNavItem[];
}) {
    return (
        <nav className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {items.map((item) => (
                <SettingsNavLink
                    key={item.title}
                    item={item}
                    active={isCurrentOrParentUrl(item.href)}
                />
            ))}
        </nav>
    );
}

function SettingsNavLink({
    item,
    active,
    stacked = false,
}: {
    item: SettingsNavItem;
    active: boolean;
    stacked?: boolean;
}) {
    const Icon = item.icon;

    return (
        <Link
            href={item.href}
            prefetch
            className={cn(
                'group relative transition-[transform,color,background-color,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none',
                stacked
                    ? 'flex min-h-12 items-center gap-3 rounded-xl p-1 px-3'
                    : 'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3 py-2',
                active
                    ? 'border-transparent bg-muted/80 text-foreground'
                    : 'border-transparent text-muted-foreground hover:border-border/80 hover:bg-background/80 hover:text-foreground',
            )}
        >
            {Icon && (
                <span
                    className={cn(
                        'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full transition-colors',
                        active
                            ? 'bg-background text-primary'
                            : 'bg-muted/60 text-muted-foreground group-hover:bg-muted group-hover:text-foreground',
                    )}
                >
                    <HugeiconsIcon icon={Icon} className="size-4" />
                </span>
            )}

            <span className={cn('min-w-0', stacked ? 'space-y-1' : '')}>
                <span className="block text-sm font-medium tracking-tight whitespace-nowrap">
                    {item.title}
                </span>
                {/* {stacked && item.description && (
                    <span className="block text-sm leading-5 text-muted-foreground">
                        {item.description}
                    </span>
                )} */}
            </span>
        </Link>
    );
}

function SettingsContent({ children }: Props) {
    const activeEntry = useActiveSettingsFormFooterEntry();
    const shouldReduceMotion = useReducedMotion();
    const hasVisibleFooter = activeEntry !== null;

    return (
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
            <section className="flex-1 overflow-y-auto px-1 pt-1 pb-6 md:px-0">
                <div
                    className={cn(
                        'space-y-6 pb-10',
                        hasVisibleFooter && 'pb-28 sm:pb-32',
                    )}
                >
                    {children}
                </div>
            </section>

            <AnimatePresence initial={false}>
                {activeEntry && (
                    <motion.div
                        key={activeEntry.formId}
                        initial={
                            shouldReduceMotion
                                ? { opacity: 1 }
                                : { opacity: 0, y: 14 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                            shouldReduceMotion
                                ? { opacity: 1 }
                                : { opacity: 0, y: 10 }
                        }
                        transition={{
                            duration: shouldReduceMotion ? 0 : 0.2,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-40 pb-2"
                    >
                        <div className="pointer-events-auto px-1 md:px-0">
                            <SectionFormFooter
                                form={activeEntry.formId}
                                processing={activeEntry.isSubmitting}
                                submitLabel={activeEntry.submitLabel}
                                hint={activeEntry.hint}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

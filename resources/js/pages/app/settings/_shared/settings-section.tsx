import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { SettingsHelpTooltip } from '@/pages/app/settings/_shared/settings-help-tooltip';

type Props = {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
    bodyClassName?: string;
    density?: 'default' | 'compact';
};

export function SettingsSection({
    title,
    description,
    children,
    className,
    bodyClassName,
    density = 'default',
}: Props) {
    return (
        <section
            className={cn(
                density === 'compact'
                    ? 'flex flex-col gap-4 border-t border-border/70 py-6'
                    : 'flex flex-col gap-5 border-t border-border/70 py-8',
                'first:border-t-0 first:pt-0 last:pb-2',
                className,
            )}
        >
            <header
                className={cn(
                    density === 'compact' ? 'space-y-1' : 'space-y-1.5',
                )}
            >
                <div className="flex items-start gap-1.5">
                    <h2 className="text-base font-semibold tracking-tight text-balance md:text-[1.06rem]">
                        {title}
                    </h2>
                    {description && (
                        <SettingsHelpTooltip
                            content={description}
                            label={`About ${title}`}
                            className="mt-0.5"
                            side="right"
                        />
                    )}
                </div>
            </header>

            <div
                className={cn(
                    density === 'compact'
                        ? 'space-y-4 pt-0.5'
                        : 'space-y-5 pt-1',
                    bodyClassName,
                )}
            >
                {children}
            </div>
        </section>
    );
}

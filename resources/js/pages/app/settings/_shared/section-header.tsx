import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useSettingsFormFooterSummary } from '@/pages/app/settings/_shared/settings-form-footer-registry';
import { SettingsHelpTooltip } from '@/pages/app/settings/_shared/settings-help-tooltip';

type Props = {
    title: string;
    description?: string;
    actions?: ReactNode;
    eyebrow?: string;
    className?: string;
    descriptionVariant?: 'default' | 'subtle';
};

export function SectionHeader({
    title,
    description,
    actions,
    eyebrow = 'Settings',
    className,
    descriptionVariant = 'default',
}: Props) {
    const { dirtyCount, hasBlockingChanges } = useSettingsFormFooterSummary();

    return (
        <header className={cn('pb-2', className)}>
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                        <p className="text-[0.72rem] font-medium tracking-[0.1em] text-muted-foreground uppercase">
                            {eyebrow}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span
                                className={cn(
                                    'size-2 rounded-full',
                                    hasBlockingChanges
                                        ? 'bg-amber-500'
                                        : 'bg-emerald-500',
                                )}
                            />
                            <span>
                                {dirtyCount > 0
                                    ? `${dirtyCount} unsaved ${dirtyCount === 1 ? 'section' : 'sections'}`
                                    : 'All changes saved'}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-start gap-2">
                        <h1 className="max-w-4xl font-heading text-3xl tracking-[-0.04em] text-balance md:text-[2.35rem]">
                            {title}
                        </h1>
                        {description && (
                            <SettingsHelpTooltip
                                content={description}
                                label={`About ${title}`}
                                className={cn(
                                    'mt-1',
                                    descriptionVariant === 'subtle' &&
                                        'opacity-80',
                                )}
                                side="right"
                            />
                        )}
                    </div>
                </div>

                {actions && (
                    <div className="flex items-center gap-2 md:justify-end">
                        {actions}
                    </div>
                )}
            </div>
        </header>
    );
}

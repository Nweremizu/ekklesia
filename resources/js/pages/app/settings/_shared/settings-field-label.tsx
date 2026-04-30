import type { ReactNode } from 'react';
import { FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { SettingsHelpTooltip } from '@/pages/app/settings/_shared/settings-help-tooltip';

type Props = {
    children: ReactNode;
    htmlFor?: string;
    help?: ReactNode;
    helpLabel?: string;
    optional?: boolean;
    className?: string;
};

export function SettingsFieldLabel({
    children,
    htmlFor,
    help,
    helpLabel,
    optional = false,
    className,
}: Props) {
    return (
        <div className={cn('flex items-center gap-1.5', className)}>
            <FieldLabel htmlFor={htmlFor} className="gap-0">
                {children}
            </FieldLabel>

            {optional && (
                <span className="text-xs font-normal text-muted-foreground">
                    Optional
                </span>
            )}

            {help && (
                <SettingsHelpTooltip
                    content={help}
                    label={helpLabel ?? 'More information'}
                />
            )}
        </div>
    );
}

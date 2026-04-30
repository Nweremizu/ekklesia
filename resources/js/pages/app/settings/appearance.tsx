import {
    MonitorSpeakerIcon,
    Moon01Icon,
    Sun01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { HTMLAttributes } from 'react';
import { Button } from '@/components/ui/button';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: {
        value: Appearance;
        icon: Parameters<typeof HugeiconsIcon>[0]['icon'];
        label: string;
    }[] = [
        { value: 'light', icon: Sun01Icon, label: 'Light' },
        { value: 'dark', icon: Moon01Icon, label: 'Dark' },
        { value: 'system', icon: MonitorSpeakerIcon, label: 'System' },
    ];

    return (
        <div
            className={cn(
                'inline-flex gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800',
                className,
            )}
            {...props}
        >
            {tabs.map(({ value, icon: Icon, label }) => (
                <Button
                    key={value}
                    onClick={() => updateAppearance(value)}
                    type="button"
                    variant="ghost"
                    className={cn(
                        'h-auto items-center rounded-md px-3.5 py-1.5 transition-colors',
                        appearance === value
                            ? 'bg-white shadow-xs dark:bg-neutral-700 dark:text-neutral-100'
                            : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-black dark:text-neutral-400 dark:hover:bg-neutral-700/60',
                    )}
                >
                    <HugeiconsIcon
                        icon={Icon}
                        className="-ml-1 size-4"
                        aria-hidden
                    />
                    <span className="ml-1.5 text-sm">{label}</span>
                </Button>
            ))}
        </div>
    );
}

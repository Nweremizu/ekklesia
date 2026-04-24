import {
    GridViewIcon,
    LeftToRightListBulletIcon,
    LayoutThreeRowIcon,
} from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';
import type { ViewMode } from '@/types';

const ICON_BY_MODE: Record<ViewMode, IconSvgElement> = {
    table: LayoutThreeRowIcon,
    list: LeftToRightListBulletIcon,
    card: GridViewIcon,
};

export interface EntityViewOption {
    value: ViewMode;
    label: string;
}

interface EntityViewSwitcherProps {
    layoutId: string;
    options: EntityViewOption[];
    value: ViewMode;
    onChange: (value: ViewMode) => void;
}

export function EntityViewSwitcher({
    layoutId,
    options,
    value,
    onChange,
}: EntityViewSwitcherProps) {
    return (
        <div
            role="group"
            aria-label="Change view"
            className="relative inline-flex items-center rounded-full bg-muted/60 p-1 ring-1 ring-foreground/5 ring-inset"
        >
            {options.map((option) => {
                const Icon = ICON_BY_MODE[option.value];
                const isActive = value === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            'relative z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                            isActive
                                ? 'text-foreground'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                    >
                        {isActive && (
                            <motion.span
                                layoutId={layoutId}
                                className="absolute inset-0 -z-10 rounded-full bg-background shadow-sm ring-1 ring-foreground/5"
                                transition={{
                                    type: 'spring',
                                    stiffness: 500,
                                    damping: 38,
                                }}
                            />
                        )}
                        <HugeiconsIcon
                            icon={Icon}
                            className="size-3.5"
                            aria-hidden
                        />
                        <span>{option.label}</span>
                    </button>
                );
            })}
        </div>
    );
}

import { InformationCircleIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

type Props = {
    content: ReactNode;
    label: string;
    className?: string;
    side?: 'top' | 'right' | 'bottom' | 'left';
};

export function SettingsHelpTooltip({
    content,
    label,
    className,
    side = 'top',
}: Props) {
    return (
        <TooltipProvider delay={120}>
            <Tooltip>
                <TooltipTrigger>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={label}
                        className={cn(
                            'size-5 rounded-full text-muted-foreground/80 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                            className,
                        )}
                    >
                        <HugeiconsIcon
                            icon={InformationCircleIcon}
                            className="size-3.5"
                            aria-hidden
                        />
                    </Button>
                </TooltipTrigger>
                <TooltipContent
                    side={side}
                    className="max-w-[20rem] text-left leading-5 text-pretty"
                >
                    {content}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

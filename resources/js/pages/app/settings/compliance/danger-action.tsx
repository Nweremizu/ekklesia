import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Props = {
    title: string;
    description: string;
    children: ReactNode;
    tone?: 'default' | 'destructive';
    className?: string;
};

export function DangerAction({
    title,
    description,
    children,
    tone = 'default',
    className,
}: Props) {
    return (
        <section
            className={cn(
                'space-y-4 border-t pt-4',
                tone === 'destructive'
                    ? 'border-destructive/40'
                    : 'border-border/50',
                className,
            )}
        >
            <div className="space-y-1">
                <h3
                    className={cn(
                        'text-sm font-semibold tracking-tight',
                        tone === 'destructive'
                            ? 'text-destructive'
                            : 'text-foreground',
                    )}
                >
                    {title}
                </h3>
                <p className="text-xs text-pretty text-muted-foreground">
                    {description}
                </p>
            </div>

            {children}
        </section>
    );
}

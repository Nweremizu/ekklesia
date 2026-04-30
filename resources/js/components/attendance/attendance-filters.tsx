import { FilterIcon, SearchIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import type { ServiceWindow } from './types';
import { WINDOW_OPTIONS } from './types';

interface AttendanceFiltersProps {
    query: string;
    onQueryChange: (value: string) => void;
    windowFilter: ServiceWindow;
    onWindowChange: (value: ServiceWindow) => void;
    resultCount: number;
}

export function AttendanceFilters({
    query,
    onQueryChange,
    windowFilter,
    onWindowChange,
    resultCount,
}: AttendanceFiltersProps) {
    return (
        <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative min-w-[16rem] flex-1">
                    <Label
                        htmlFor="attendance-service-search"
                        className="sr-only"
                    >
                        Search services
                    </Label>
                    <HugeiconsIcon
                        icon={SearchIcon}
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden
                    />
                    <Input
                        id="attendance-service-search"
                        value={query}
                        onChange={(event) => onQueryChange(event.target.value)}
                        placeholder="Search service name or type"
                        className="h-10 pr-3 pl-9"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        <HugeiconsIcon
                            icon={FilterIcon}
                            className="size-3.5"
                            aria-hidden
                        />
                        <span>Quick filters</span>
                    </div>

                    <ButtonGroup className="rounded-xl border border-border/70 bg-background/80 p-1">
                        {WINDOW_OPTIONS.map((option) => (
                            <Button
                                key={option.value}
                                type="button"
                                size="sm"
                                variant={
                                    windowFilter === option.value
                                        ? 'secondary'
                                        : 'ghost'
                                }
                                className={cn(
                                    'rounded-lg',
                                    windowFilter === option.value &&
                                        'rounded-lg bg-primary/80 text-primary-foreground hover:bg-primary/60',
                                )}
                                onClick={() => onWindowChange(option.value)}
                            >
                                {option.label}
                            </Button>
                        ))}
                    </ButtonGroup>
                </div>
            </div>

            <p className="text-xs text-muted-foreground tabular-nums">
                {resultCount.toLocaleString()} services shown
            </p>
        </section>
    );
}

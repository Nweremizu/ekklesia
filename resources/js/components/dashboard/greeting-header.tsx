import { Calendar01Icon, MoreHorizontal } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { usePage } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

const RANGES = [
    { key: 'this_week', label: 'This week' },
    { key: 'last_week', label: 'Last week' },
    { key: 'this_month', label: 'This month' },
    { key: 'last_30', label: 'Last 30 days' },
] as const;

type RangeKey = (typeof RANGES)[number]['key'];

interface Props {
    range: RangeKey;
    onRangeChange: (r: RangeKey) => void;
}

export function GreetingHeader({ range, onRangeChange }: Props) {
    const { auth } = usePage().props as unknown as {
        auth: { user: { name: string } };
    };
    const firstName = auth?.user?.name?.split(' ')[0] ?? 'there';
    const activeRange = RANGES.find((r) => r.key === range) ?? RANGES[1];

    return (
        <motion.header
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: EASE_OUT }}
            className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
        >
            <div className="min-w-0">
                <h1 className="flex items-center gap-2 font-heading text-2xl font-semibold tracking-tight sm:text-[26px]">
                    <span className="truncate font-heading">
                        Hello, {firstName}
                    </span>
                    <WavingHand />
                </h1>
                <p className="mt-1 font-sans text-sm text-muted-foreground">
                    Here&rsquo;s what&rsquo;s happening across your church
                    right&nbsp;now.
                </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
                <Popover>
                    <PopoverTrigger>
                        <button
                            type="button"
                            className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium shadow-xs transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <HugeiconsIcon
                                icon={Calendar01Icon}
                                className="size-3.5 text-muted-foreground"
                                aria-hidden
                            />
                            <span>{activeRange.label}</span>
                        </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-44 p-1">
                        <ul className="flex flex-col">
                            {RANGES.map((r) => (
                                <li key={r.key}>
                                    <button
                                        type="button"
                                        onClick={() => onRangeChange(r.key)}
                                        className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm transition-colors hover:bg-accent"
                                    >
                                        <span>{r.label}</span>
                                        {r.key === range && (
                                            <span
                                                aria-hidden
                                                className="size-1.5 rounded-full"
                                                style={{
                                                    background:
                                                        'var(--chart-1)',
                                                }}
                                            />
                                        )}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </PopoverContent>
                </Popover>

                <DropdownMenu>
                    <DropdownMenuTrigger>
                        <button
                            type="button"
                            aria-label="More dashboard options"
                            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <HugeiconsIcon
                                icon={MoreHorizontal}
                                className="size-4"
                                aria-hidden
                            />
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                        <DropdownMenuItem>Export snapshot</DropdownMenuItem>
                        <DropdownMenuItem>Customize layout</DropdownMenuItem>
                        <DropdownMenuItem>Refresh data</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </motion.header>
    );
}

export type { RangeKey };

function WavingHand() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.span
            aria-hidden
            initial={{ rotate: 0 }}
            animate={
                shouldReduceMotion
                    ? { rotate: 0, scale: 1, y: 0 }
                    : {
                          rotate: [0, 16, -8, 14, -5, 11, 0],
                          scale: [1, 1.06, 0.98, 1.04, 1],
                          y: [0, -1, 0, -1, 0],
                      }
            }
            transition={{
                duration: 1.25,
                delay: 0.2,
                ease: EASE_OUT,
                times: [0, 0.18, 0.34, 0.54, 0.72, 0.86, 1],
            }}
            style={{ transformOrigin: '70% 80%', display: 'inline-flex' }}
            className="text-[24px] leading-none"
        >
            <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ color: 'var(--chart-1)' }}
            >
                <path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V10" />
                <path d="M10 10V5.5a1.5 1.5 0 0 1 3 0V10" />
                <path d="M13 10V6.5a1.5 1.5 0 0 1 3 0V12" />
                <path d="M16 11.5V9a1.5 1.5 0 0 1 3 0v5.5c0 3.6-2.9 6.5-6.5 6.5S6 18.1 6 14.5V13" />
                <path d="M4 9l1 3" strokeOpacity="0.55" />
                <path d="M3 13l1.5 0.5" strokeOpacity="0.55" />
            </svg>
        </motion.span>
    );
}

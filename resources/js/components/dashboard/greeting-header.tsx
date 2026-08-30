import { RefreshIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { usePage } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

interface Props {
    isRefreshing: boolean;
    onRefreshData: () => void;
}

export function GreetingHeader({ isRefreshing, onRefreshData }: Props) {
    const { auth } = usePage().props as unknown as {
        auth: { user: { name: string } };
    };
    const firstName = auth?.user?.name?.split(' ')[0] ?? 'there';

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
                <button
                    type="button"
                    aria-label="Refresh dashboard data"
                    disabled={isRefreshing}
                    onClick={onRefreshData}
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
                >
                    <HugeiconsIcon
                        icon={RefreshIcon}
                        className={`size-4 transition-transform duration-500 ${isRefreshing ? 'animate-spin' : ''}`}
                        aria-hidden
                    />
                </button>
            </div>
        </motion.header>
    );
}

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

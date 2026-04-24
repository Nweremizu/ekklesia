import { Search } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Input } from '@/components/ui/input';

interface EntityToolbarProps {
    searchPlaceholder: string;
    searchValue: string;
    onSearchChange: (value: string) => void;
    filterControl: ReactNode;
    viewControl: ReactNode;
    animated?: boolean;
}

export function EntityToolbar({
    searchPlaceholder,
    searchValue,
    onSearchChange,
    filterControl,
    viewControl,
    animated = true,
}: EntityToolbarProps) {
    const shouldReduceMotion = useReducedMotion();
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    const hasSearchValue = Boolean(searchValue.trim());
    const shouldMorphSearch = isSearchFocused || hasSearchValue;

    const entranceTransition = useMemo(
        () =>
            shouldReduceMotion || !animated
                ? { duration: 0 }
                : { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
        [animated, shouldReduceMotion],
    );

    return (
        <motion.div
            className="flex flex-wrap items-center gap-3"
            initial={
                shouldReduceMotion || !animated
                    ? undefined
                    : { opacity: 0, y: 10 }
            }
            animate={{ opacity: 1, y: 0 }}
            transition={entranceTransition}
        >
            <motion.div
                className="relative min-w-55 flex-1"
                animate={
                    shouldReduceMotion || !animated
                        ? { opacity: 1 }
                        : {
                              scale: shouldMorphSearch ? 1.01 : 1,
                              y: shouldMorphSearch ? -1 : 0,
                          }
                }
                transition={{
                    duration: shouldReduceMotion || !animated ? 0 : 0.22,
                    ease: [0.25, 1, 0.5, 1],
                }}
            >
                <motion.span
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
                    animate={
                        shouldReduceMotion || !animated
                            ? { opacity: 1 }
                            : {
                                  x: shouldMorphSearch ? 1 : 0,
                                  scale: shouldMorphSearch ? 1.05 : 1,
                                  opacity: shouldMorphSearch ? 0.95 : 0.75,
                              }
                    }
                    transition={{
                        duration: shouldReduceMotion || !animated ? 0 : 0.2,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                >
                    <HugeiconsIcon
                        icon={Search}
                        className="size-4 text-muted-foreground"
                        aria-hidden
                    />
                </motion.span>
                <Input
                    type="search"
                    placeholder={searchPlaceholder}
                    value={searchValue}
                    onChange={(event) => onSearchChange(event.target.value)}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setIsSearchFocused(false)}
                    className="h-10 pr-9 pl-9 transition-[box-shadow,background-color,border-color] duration-200 ease-[cubic-bezier(0.25,1,0.5,1)]"
                />

                <motion.span
                    className="pointer-events-none absolute inset-0 rounded-xl ring-0"
                    aria-hidden
                    animate={
                        shouldReduceMotion || !animated
                            ? { opacity: 0 }
                            : {
                                  opacity: shouldMorphSearch ? 1 : 0,
                                  scale: shouldMorphSearch ? 1 : 0.985,
                              }
                    }
                    transition={{
                        duration: shouldReduceMotion || !animated ? 0 : 0.22,
                        ease: [0.25, 1, 0.5, 1],
                    }}
                    style={{
                        boxShadow:
                            '0 0 0 1px color-mix(in oklab, var(--primary) 40%, transparent)',
                    }}
                />
            </motion.div>

            <motion.div
                initial={
                    shouldReduceMotion || !animated
                        ? undefined
                        : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    ...entranceTransition,
                    delay: shouldReduceMotion || !animated ? 0 : 0.08,
                }}
            >
                {filterControl}
            </motion.div>

            <motion.div
                initial={
                    shouldReduceMotion || !animated
                        ? undefined
                        : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    ...entranceTransition,
                    delay: shouldReduceMotion || !animated ? 0 : 0.12,
                }}
            >
                {viewControl}
            </motion.div>
        </motion.div>
    );
}

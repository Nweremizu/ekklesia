import { motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';

interface EntityAnimatedListProps<T> {
    items: T[];
    getKey: (item: T, index: number) => string;
    renderItem: (item: T, index: number) => ReactNode;
}

interface EntityAnimatedGridProps<T> {
    items: T[];
    getKey: (item: T, index: number) => string;
    renderItem: (item: T, index: number) => ReactNode;
}

export function EntityAnimatedList<T>({
    items,
    getKey,
    renderItem,
}: EntityAnimatedListProps<T>) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <ul className="flex flex-col gap-2.5">
            {items.map((item, index) => (
                <motion.li
                    key={getKey(item, index)}
                    initial={
                        shouldReduceMotion ? undefined : { opacity: 0, x: -6 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                        delay: shouldReduceMotion
                            ? 0
                            : Math.min(index, 15) * 0.02,
                        duration: shouldReduceMotion ? 0 : 0.22,
                        ease: [0.25, 1, 0.5, 1],
                    }}
                >
                    {renderItem(item, index)}
                </motion.li>
            ))}
        </ul>
    );
}

export function EntityAnimatedGrid<T>({
    items,
    getKey,
    renderItem,
}: EntityAnimatedGridProps<T>) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <div
            className="grid gap-3 md:gap-4"
            style={{
                gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
            }}
        >
            {items.map((item, index) => (
                <motion.div
                    key={getKey(item, index)}
                    initial={
                        shouldReduceMotion
                            ? undefined
                            : { opacity: 0, y: 8, scale: 0.985 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                        delay: shouldReduceMotion
                            ? 0
                            : Math.min(index, 16) * 0.02,
                        duration: shouldReduceMotion ? 0 : 0.22,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                >
                    {renderItem(item, index)}
                </motion.div>
            ))}
        </div>
    );
}

import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface EntityFilterChip<Key extends string> {
    key: Key;
    label: string;
    value: string;
}

interface EntityFilterChipsProps<Key extends string> {
    chips: Array<EntityFilterChip<Key>>;
    onRemove: (key: Key) => void;
    onClearAll: () => void;
}

export function EntityFilterChips<Key extends string>({
    chips,
    onRemove,
    onClearAll,
}: EntityFilterChipsProps<Key>) {
    const prefersReducedMotion = useReducedMotion();

    const chipAnimation = prefersReducedMotion
        ? {
              initial: { opacity: 0 },
              animate: { opacity: 1 },
              exit: { opacity: 0 },
              transition: { duration: 0.12 },
          }
        : {
              initial: { opacity: 0, y: -4, scale: 0.9 },
              animate: { opacity: 1, y: 0, scale: 1 },
              exit: {
                  opacity: 0,
                  scale: 0.85,
                  transition: { duration: 0.12 },
              },
              transition: {
                  type: 'spring' as const,
                  stiffness: 500,
                  damping: 32,
              },
          };

    if (chips.length === 0) {
        return null;
    }

    return (
        <motion.div
            layout={!prefersReducedMotion}
            className="flex flex-wrap items-center gap-2"
            aria-label="Active filters"
        >
            <AnimatePresence initial={false}>
                {chips.map((chip) => (
                    <motion.div
                        key={chip.key}
                        layout={!prefersReducedMotion}
                        initial={chipAnimation.initial}
                        animate={chipAnimation.animate}
                        exit={chipAnimation.exit}
                        transition={chipAnimation.transition}
                        className="group inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground ring-1 ring-foreground/5 ring-inset hover:bg-muted/70"
                    >
                        <span className="text-muted-foreground">
                            {chip.label}:
                        </span>
                        <span>{chip.value}</span>

                        <button
                            type="button"
                            onClick={() => onRemove(chip.key)}
                            aria-label={`Remove ${chip.label}: ${chip.value}`}
                            className="inline-flex size-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                        >
                            <HugeiconsIcon
                                icon={Cancel01Icon}
                                className="size-3"
                                aria-hidden
                            />
                        </button>
                    </motion.div>
                ))}
            </AnimatePresence>
            {chips.length > 1 && (
                <motion.button
                    layout={!prefersReducedMotion}
                    type="button"
                    onClick={onClearAll}
                    initial={
                        prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }
                    }
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                >
                    Clear all
                </motion.button>
            )}
        </motion.div>
    );
}

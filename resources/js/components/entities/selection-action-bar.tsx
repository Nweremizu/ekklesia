import {
    Cancel01Icon,
    Delete02Icon,
    Download04Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface EntitySelectionActionBarProps {
    selectedIds: string[];
    singularLabel: string;
    pluralLabel: string;
    deleteDescription: string;
    onClear: () => void;
    onExport?: () => void;
    onDelete?: () => Promise<void> | void;
    canExport?: boolean;
    canDelete?: boolean;
}

export function EntitySelectionActionBar({
    selectedIds,
    singularLabel,
    pluralLabel,
    deleteDescription,
    onClear,
    onExport,
    onDelete,
    canExport = false,
    canDelete = false,
}: EntitySelectionActionBarProps) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const count = selectedIds.length;
    const visible = count > 0;

    useEffect(() => {
        if (!visible || confirmOpen) {
            return;
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClear();
            }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => {
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [visible, confirmOpen, onClear]);

    const handleDelete = async () => {
        if (!onDelete) {
            return;
        }

        setIsDeleting(true);

        try {
            await onDelete();
            onClear();
            setConfirmOpen(false);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <>
            <AnimatePresence>
                {visible && (
                    <motion.div
                        key="entity-selection-action-bar"
                        initial={{ y: 24, opacity: 0, scale: 0.96 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 16, opacity: 0, scale: 0.98 }}
                        transition={{
                            duration: 0.22,
                            ease: [0.23, 1, 0.32, 1],
                        }}
                        className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-2xl items-center gap-2 rounded-full bg-foreground/95 py-1.5 pr-1.5 pl-2 text-background shadow-xl ring-1 ring-foreground/10 supports-backdrop-filter:bg-foreground/85 supports-backdrop-filter:backdrop-blur-md md:bottom-6"
                        role="region"
                        aria-label={`${count} ${count === 1 ? singularLabel : pluralLabel} selected`}
                    >
                        <button
                            type="button"
                            onClick={onClear}
                            aria-label="Clear selection"
                            className="inline-flex size-7 shrink-0 items-center justify-center rounded-full text-background/70 transition-colors hover:bg-background/10 hover:text-background focus-visible:ring-2 focus-visible:ring-background/40 focus-visible:outline-none"
                        >
                            <HugeiconsIcon
                                icon={Cancel01Icon}
                                className="size-3.5"
                                aria-hidden
                            />
                        </button>

                        <p className="flex items-baseline gap-1.5 px-1 text-sm">
                            <motion.span
                                key={count}
                                initial={{ y: -4, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ duration: 0.15 }}
                                className="font-semibold tabular-nums"
                            >
                                {count}
                            </motion.span>
                            <span className="text-background/65">
                                {count === 1 ? singularLabel : pluralLabel}{' '}
                                selected
                            </span>
                        </p>

                        <span
                            aria-hidden
                            className="mx-1 h-5 w-px bg-background/15"
                        />

                        {canExport && onExport && (
                            <button
                                type="button"
                                onClick={onExport}
                                className="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-background/85 transition-colors hover:bg-background/10 hover:text-background focus-visible:ring-2 focus-visible:ring-background/40 focus-visible:outline-none"
                            >
                                <HugeiconsIcon
                                    icon={Download04Icon}
                                    className="size-3.5"
                                    aria-hidden
                                />
                                Export
                            </button>
                        )}

                        {canDelete && onDelete && (
                            <button
                                type="button"
                                onClick={() => setConfirmOpen(true)}
                                className="inline-flex h-7 items-center gap-1.5 rounded-full bg-background/8 px-3 text-sm font-medium text-background transition-colors hover:bg-rose-500/85 focus-visible:ring-2 focus-visible:ring-rose-400/50 focus-visible:outline-none"
                            >
                                <HugeiconsIcon
                                    icon={Delete02Icon}
                                    className="size-3.5"
                                    aria-hidden
                                />
                                Delete
                            </button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {canDelete && onDelete && (
                <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>
                                Delete {count}{' '}
                                {count === 1 ? singularLabel : pluralLabel}?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                {deleteDescription}
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel disabled={isDeleting}>
                                Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                                onClick={handleDelete}
                                disabled={isDeleting}
                                className="text-destructive-foreground bg-destructive hover:bg-destructive/90"
                            >
                                {isDeleting ? 'Deleting…' : `Delete ${count}`}
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </>
    );
}

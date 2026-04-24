import { UserGroupFreeIcons } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';

interface EntityEmptyStateProps {
    singularLabel: string;
    pluralLabel: string;
    createLabel: string;
    description?: string;
    title?: string;
    hasFilters?: boolean;
    onClearFilters?: () => void;
    onAdd?: () => void;
    canCreate?: boolean;
}

export function EntityEmptyState({
    singularLabel,
    pluralLabel,
    createLabel,
    description,
    title,
    hasFilters = false,
    onClearFilters,
    onAdd,
    canCreate = false,
}: EntityEmptyStateProps) {
    const resolvedTitle =
        title ??
        (hasFilters
            ? `No ${pluralLabel} match these filters`
            : `No ${pluralLabel} yet`);

    const resolvedDescription =
        description ??
        (hasFilters
            ? 'Try removing a filter or adjusting your search term.'
            : `Add your first ${singularLabel} to get started.`);

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-foreground/15 bg-card/40 px-6 py-16 text-center"
        >
            <div className="flex size-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <HugeiconsIcon
                    icon={UserGroupFreeIcons}
                    className="size-7"
                    aria-hidden
                />
            </div>
            <div className="max-w-sm">
                <h3 className="font-heading text-base font-medium">
                    {resolvedTitle}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    {resolvedDescription}
                </p>
            </div>
            <div className="flex items-center gap-2">
                {hasFilters && onClearFilters && (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onClearFilters}
                    >
                        Clear filters
                    </Button>
                )}
                {!hasFilters && canCreate && onAdd && (
                    <Button size="sm" onClick={onAdd}>
                        {createLabel}
                    </Button>
                )}
            </div>
        </motion.div>
    );
}

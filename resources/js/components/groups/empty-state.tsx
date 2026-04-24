import { EntityEmptyState } from '@/components/entities/empty-state';

interface Props {
    title?: string;
    description?: string;
    hasFilters?: boolean;
    onClearFilters?: () => void;
    onAdd?: () => void;
    canCreate?: boolean;
}

export function GroupsEmptyState({
    title,
    description,
    hasFilters = false,
    onClearFilters,
    onAdd,
    canCreate = false,
}: Props) {
    return (
        <EntityEmptyState
            singularLabel="group"
            pluralLabel="groups"
            createLabel="Add group"
            title={title}
            description={
                description ??
                (!hasFilters
                    ? 'Add your first ministry, small group, or team to start organising people in your church.'
                    : undefined)
            }
            hasFilters={hasFilters}
            onClearFilters={onClearFilters}
            onAdd={onAdd}
            canCreate={canCreate}
        />
    );
}

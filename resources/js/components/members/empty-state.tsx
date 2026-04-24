import { EntityEmptyState } from '@/components/entities/empty-state';

interface Props {
    title?: string;
    description?: string;
    hasFilters?: boolean;
    onClearFilters?: () => void;
    onAdd?: () => void;
    canCreate?: boolean;
}

export function MembersEmptyState({
    title,
    description,
    hasFilters = false,
    onClearFilters,
    onAdd,
    canCreate = false,
}: Props) {
    return (
        <EntityEmptyState
            singularLabel="member"
            pluralLabel="members"
            createLabel="Add member"
            title={title}
            description={description}
            hasFilters={hasFilters}
            onClearFilters={onClearFilters}
            onAdd={onAdd}
            canCreate={canCreate}
        />
    );
}

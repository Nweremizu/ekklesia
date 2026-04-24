import { EntityFilterChips } from '@/components/entities/filter-chips';
import type { EntityFilterChip } from '@/components/entities/filter-chips';
import type {
    GroupLeaderOption,
    GroupParentOption,
    GroupsFilters,
} from '@/types';
import { TYPE_OPTIONS } from './constants';

type Chip = EntityFilterChip<keyof GroupsFilters>;

interface Props {
    filters: GroupsFilters;
    parents: GroupParentOption[];
    leaders: GroupLeaderOption[];
    onRemove: (key: keyof GroupsFilters) => void;
    onClearAll: () => void;
}

export function FilterChips({
    filters,
    parents,
    leaders,
    onRemove,
    onClearAll,
}: Props) {
    const chips = buildChips(filters, parents, leaders);

    return (
        <EntityFilterChips
            chips={chips}
            onRemove={onRemove}
            onClearAll={onClearAll}
        />
    );
}

function buildChips(
    filters: GroupsFilters,
    parents: GroupParentOption[],
    leaders: GroupLeaderOption[],
): Chip[] {
    const chips: Chip[] = [];

    const typeLabel = TYPE_OPTIONS.find((o) => o.value === filters.type)?.label;

    if (typeLabel) {
        chips.push({ key: 'type', label: 'Type', value: typeLabel });
    }

    if (filters.is_active !== undefined && filters.is_active !== null) {
        chips.push({
            key: 'is_active',
            label: 'Status',
            value: filters.is_active ? 'Active' : 'Inactive',
        });
    }

    const parentName = parents.find(
        (p) => p.id === filters.parent_group_id,
    )?.name;

    if (parentName) {
        chips.push({
            key: 'parent_group_id',
            label: 'Parent',
            value: parentName,
        });
    }

    const leaderName = leaders.find(
        (l) => l.id === filters.leader_id,
    )?.display_name;

    if (leaderName) {
        chips.push({ key: 'leader_id', label: 'Leader', value: leaderName });
    }

    return chips;
}

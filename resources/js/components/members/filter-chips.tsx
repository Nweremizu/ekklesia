import { EntityFilterChips } from '@/components/entities/filter-chips';
import type { EntityFilterChip } from '@/components/entities/filter-chips';
import {
    GENDER_OPTIONS,
    JOINED_PERIOD_LABELS,
    STATUS_OPTIONS,
    TYPE_OPTIONS,
} from '@/components/members/utils';
import type { FamilyOption, GroupOption, MembersFilters } from '@/types';
type Chip = EntityFilterChip<keyof MembersFilters>;

interface Props {
    filters: MembersFilters;
    groups: GroupOption[];
    families: FamilyOption[];
    onRemove: (key: keyof MembersFilters) => void;
    onClearAll: () => void;
}

export function FilterChips({
    filters,
    groups,
    families,
    onRemove,
    onClearAll,
}: Props) {
    const chips = buildChips(filters, groups, families);

    return (
        <EntityFilterChips
            chips={chips}
            onRemove={onRemove}
            onClearAll={onClearAll}
        />
    );
}

function buildChips(
    filters: MembersFilters,
    groups: GroupOption[],
    families: FamilyOption[],
): Chip[] {
    const chips: Chip[] = [];
    const statusLabel = STATUS_OPTIONS.find(
        (o) => o.value === filters.status,
    )?.label;

    if (statusLabel) {
        chips.push({ key: 'status', label: 'Status', value: statusLabel });
    }

    const typeLabel = TYPE_OPTIONS.find((o) => o.value === filters.type)?.label;

    if (typeLabel) {
        chips.push({ key: 'type', label: 'Type', value: typeLabel });
    }

    const genderLabel = GENDER_OPTIONS.find(
        (o) => o.value === filters.gender,
    )?.label;

    if (genderLabel) {
        chips.push({ key: 'gender', label: 'Gender', value: genderLabel });
    }

    const groupName = groups.find((g) => g.id === filters.group_id)?.name;

    if (groupName) {
        chips.push({ key: 'group_id', label: 'Group', value: groupName });
    }

    const familyName = families.find((f) => f.id === filters.family_id)?.name;

    if (familyName) {
        chips.push({ key: 'family_id', label: 'Family', value: familyName });
    }

    const joinedChipValue = formatJoinedFilterValue(filters);

    if (joinedChipValue) {
        chips.push({
            key: 'joined_period',
            label: 'Date joined',
            value: joinedChipValue,
        });
    }

    return chips;
}

function formatJoinedFilterValue(filters: MembersFilters): string | null {
    if (!filters.joined_period) {
        return null;
    }

    if (filters.joined_period === 'custom') {
        if (filters.joined_from && filters.joined_to) {
            return `${formatIsoDate(filters.joined_from)} - ${formatIsoDate(filters.joined_to)}`;
        }

        if (filters.joined_from) {
            return `From ${formatIsoDate(filters.joined_from)}`;
        }

        if (filters.joined_to) {
            return `Until ${formatIsoDate(filters.joined_to)}`;
        }

        return null;
    }

    return JOINED_PERIOD_LABELS[filters.joined_period] ?? null;
}

function formatIsoDate(value: string): string {
    const date = new Date(`${value}T00:00:00`);

    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
          });
}

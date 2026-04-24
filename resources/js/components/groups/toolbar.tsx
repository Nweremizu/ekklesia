import { EntityToolbar } from '@/components/entities/toolbar';
import { FilterMenu } from '@/components/groups/filter-menu';
import { ViewSwitcher } from '@/components/groups/view-switcher';
import type {
    GroupLeaderOption,
    GroupParentOption,
    GroupsFilters,
    ViewMode,
} from '@/types';

interface Props {
    filters: GroupsFilters;
    parents: GroupParentOption[];
    leaders: GroupLeaderOption[];
    view: ViewMode;
    onViewChange: (view: ViewMode) => void;
    onFiltersChange: (next: GroupsFilters) => void;
    onClearFilters: () => void;
}

export function GroupsToolbar({
    filters,
    parents,
    leaders,
    view,
    onViewChange,
    onFiltersChange,
    onClearFilters,
}: Props) {
    return (
        <EntityToolbar
            searchPlaceholder="Search group name or description…"
            searchValue={filters.search ?? ''}
            onSearchChange={(value) =>
                onFiltersChange({ ...filters, search: value || undefined })
            }
            filterControl={
                <FilterMenu
                    filters={filters}
                    parents={parents}
                    leaders={leaders}
                    onChange={onFiltersChange}
                    onClear={onClearFilters}
                />
            }
            viewControl={<ViewSwitcher value={view} onChange={onViewChange} />}
        />
    );
}

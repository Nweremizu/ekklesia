import { EntityToolbar } from '@/components/entities/toolbar';
import type {
    FamilyOption,
    GroupOption,
    MembersFilters,
    ViewMode,
} from '@/types';
import { FilterMenu } from './filter-menu';
import { ViewSwitcher } from './view-switcher';

interface Props {
    filters: MembersFilters;
    groups: GroupOption[];
    families: FamilyOption[];
    view: ViewMode;
    onViewChange: (view: ViewMode) => void;
    onFiltersChange: (next: MembersFilters) => void;
    onClearFilters: () => void;
}

export function MembersToolbar({
    filters,
    groups,
    families,
    view,
    onViewChange,
    onFiltersChange,
    onClearFilters,
}: Props) {
    return (
        <EntityToolbar
            searchPlaceholder="Search name, email, phone, number…"
            searchValue={filters.search ?? ''}
            onSearchChange={(value) =>
                onFiltersChange({ ...filters, search: value || undefined })
            }
            filterControl={
                <FilterMenu
                    filters={filters}
                    groups={groups}
                    families={families}
                    onChange={onFiltersChange}
                    onClear={onClearFilters}
                />
            }
            viewControl={<ViewSwitcher value={view} onChange={onViewChange} />}
            animated
        />
    );
}

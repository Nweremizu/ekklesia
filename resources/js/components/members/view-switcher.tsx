import { EntityViewSwitcher } from '@/components/entities/view-switcher';
import { VIEW_MODES } from '@/components/members/utils';
import type { ViewMode } from '@/types';

interface Props {
    value: ViewMode;
    onChange: (value: ViewMode) => void;
}

export function ViewSwitcher({ value, onChange }: Props) {
    return (
        <EntityViewSwitcher
            layoutId="members-view-pill"
            options={VIEW_MODES}
            value={value}
            onChange={onChange}
        />
    );
}

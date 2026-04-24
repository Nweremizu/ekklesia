import { EntityViewSwitcher } from '@/components/entities/view-switcher';
import type { ViewMode } from '@/types';
import { VIEW_MODES } from './constants';

interface Props {
    value: ViewMode;
    onChange: (value: ViewMode) => void;
}

export function ViewSwitcher({ value, onChange }: Props) {
    return (
        <EntityViewSwitcher
            layoutId="groups-view-pill"
            options={VIEW_MODES}
            value={value}
            onChange={onChange}
        />
    );
}

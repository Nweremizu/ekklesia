import type { GroupRole, GroupType, ViewMode } from '@/types';

export const TYPE_OPTIONS: { value: GroupType; label: string }[] = [
    { value: 'ministry', label: 'Ministry' },
    { value: 'department', label: 'Department' },
    { value: 'small_group', label: 'Small Group' },
    { value: 'choir', label: 'Choir' },
    { value: 'youth', label: 'Youth' },
    { value: 'children', label: 'Children' },
    { value: 'cell', label: 'Cell' },
    { value: 'other', label: 'Other' },
];

export const ROLE_OPTIONS: { value: GroupRole; label: string }[] = [
    { value: 'leader', label: 'Leader' },
    { value: 'co_leader', label: 'Co-leader' },
    { value: 'secretary', label: 'Secretary' },
    { value: 'coordinator', label: 'Coordinator' },
    { value: 'member', label: 'Member' },
];

export const ACTIVE_OPTIONS: { value: 'true' | 'false'; label: string }[] = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' },
];

export const MEETING_DAY_OPTIONS: { value: string; label: string }[] = [
    { value: 'Sunday', label: 'Sunday' },
    { value: 'Monday', label: 'Monday' },
    { value: 'Tuesday', label: 'Tuesday' },
    { value: 'Wednesday', label: 'Wednesday' },
    { value: 'Thursday', label: 'Thursday' },
    { value: 'Friday', label: 'Friday' },
    { value: 'Saturday', label: 'Saturday' },
];

export const TYPE_STYLES: Record<
    GroupType,
    { dot: string; text: string; bg: string; ring: string }
> = {
    ministry: {
        dot: 'bg-indigo-500',
        text: 'text-indigo-700 dark:text-indigo-300',
        bg: 'bg-indigo-500/10',
        ring: 'ring-indigo-500/20',
    },
    department: {
        dot: 'bg-blue-500',
        text: 'text-blue-700 dark:text-blue-300',
        bg: 'bg-blue-500/10',
        ring: 'ring-blue-500/20',
    },
    small_group: {
        dot: 'bg-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-300',
        bg: 'bg-emerald-500/10',
        ring: 'ring-emerald-500/20',
    },
    choir: {
        dot: 'bg-violet-500',
        text: 'text-violet-700 dark:text-violet-300',
        bg: 'bg-violet-500/10',
        ring: 'ring-violet-500/20',
    },
    youth: {
        dot: 'bg-orange-500',
        text: 'text-orange-700 dark:text-orange-300',
        bg: 'bg-orange-500/10',
        ring: 'ring-orange-500/20',
    },
    children: {
        dot: 'bg-pink-500',
        text: 'text-pink-700 dark:text-pink-300',
        bg: 'bg-pink-500/10',
        ring: 'ring-pink-500/20',
    },
    cell: {
        dot: 'bg-teal-500',
        text: 'text-teal-700 dark:text-teal-300',
        bg: 'bg-teal-500/10',
        ring: 'ring-teal-500/20',
    },
    other: {
        dot: 'bg-zinc-400',
        text: 'text-zinc-700 dark:text-zinc-300',
        bg: 'bg-zinc-500/10',
        ring: 'ring-zinc-500/20',
    },
};

export const VIEW_MODES: { value: ViewMode; label: string }[] = [
    { value: 'table', label: 'Table' },
    { value: 'list', label: 'List' },
    { value: 'card', label: 'Cards' },
];

export const FILTER_STORAGE_KEY = 'groups:view-mode';

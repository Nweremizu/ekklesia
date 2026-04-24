import { TYPE_OPTIONS } from '@/components/members/utils';
import { NOTE_TYPES } from '@/pages/app/members/sub-types';
import type { NoteType } from '@/pages/app/members/sub-types';
import type { MembershipType } from '@/types';

export const NOTE_TYPE_LABEL = Object.fromEntries(
    NOTE_TYPES.map((t) => [t.value, t.label]),
) as Record<NoteType, string>;

export const TYPE_LABEL = Object.fromEntries(
    TYPE_OPTIONS.map((t) => [t.value, t.label]),
) as Record<MembershipType, string>;

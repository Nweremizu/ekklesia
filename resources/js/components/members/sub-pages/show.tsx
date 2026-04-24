import {
    ArrowLeft01Icon,
    Cake,
    Edit01Icon,
    Home01Icon,
    LockIcon,
    Plus,
    Delete01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import {
    destroy as destroyMember,
    destroyNote,
    edit,
    index,
    storeNote,
    updateNote,
} from '@/actions/App/Http/Controllers/MemberController';
import { TYPE_OPTIONS } from '@/components/members/utils';
import {
    ActivityRow,
    ActivitySection,
    EmptyLine,
} from '@/components/members/view/activity-section';
import { MemberAvatar } from '@/components/members/view/member-avatar';
import {
    ContactLine,
    Dot,
    Fact,
    FactGrid,
    SectionRow,
    Stat,
} from '@/components/members/view/section-row';
import { StatusBadge } from '@/components/members/view/status-badge';
import { DeleteMemberDialog } from '@/components/modals/delete-member-dialog';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldContent,
    FieldError,
    FieldLabel,
} from '@/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { formatDuration, capitalize } from '@/lib/utils';
import type { NoteType } from '@/pages/app/members/sub-types';
import type {
    MemberNoteRow,
    NoteFormData,
    PageProps,
} from '@/pages/app/members/sub-types';
import { NOTE_TYPES } from '@/pages/app/members/sub-types';
import type { MembershipType } from '@/types';

const NOTE_TYPE_LABEL = Object.fromEntries(
    NOTE_TYPES.map((t) => [t.value, t.label]),
) as Record<NoteType, string>;
const TYPE_LABEL = Object.fromEntries(
    TYPE_OPTIONS.map((t) => [t.value, t.label]),
) as Record<MembershipType, string>;

type MockMemberScenario = 'sample' | 'empty' | 'locked';

interface MockMemberData {
    member: PageProps['member'];
    notes: PageProps['notes'];
    activity: PageProps['activity'];
    attendance: PageProps['attendance'];
    can: PageProps['can'];
}

function resolveMockMemberScenario(): MockMemberScenario | null {
    if (!import.meta.env.DEV || typeof window === 'undefined') {
        return null;
    }

    const value = new URLSearchParams(window.location.search).get('mockMember');

    if (!value) {
        return null;
    }

    if (value === '1' || value === 'sample') {
        return 'sample';
    }

    if (value === 'empty' || value === 'locked') {
        return value;
    }

    return null;
}

function isoDateDaysAgo(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() - days);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatDisplayDate(value: string | null | undefined): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(date);
}

function buildMockMemberData(
    scenario: MockMemberScenario | null,
    fallbackMemberId: string,
): MockMemberData | null {
    if (!scenario) {
        return null;
    }

    const mockMember: PageProps['member'] = {
        id: fallbackMemberId,
        member_number: 'M-2048',
        first_name: 'Adaeze',
        last_name: 'Okafor',
        middle_name: null,
        display_name: 'Adaeze Okafor',
        full_name: 'Adaeze Okafor',
        gender: 'female',
        email: 'adaeze.okafor@example.test',
        phone: '+1 555 010 2048',
        city: 'Austin',
        state: 'TX',
        address: '422 Cedar Hill Rd',
        date_of_birth: '1994-06-18',
        membership_status: 'active',
        membership_type: 'full',
        joined_at: isoDateDaysAgo(560),
        profile_photo_url: '',
        age: 31,
        family: { id: 'fam-1', name: 'Okafor Family' },
    };

    const sampleNotes: PageProps['notes'] = [
        {
            id: 'note-1',
            type: 'pastoral',
            content:
                'Visited after Sunday service. Requested follow-up prayer with family.',
            is_private: true,
            author_name: 'Pastor James',
            created_at: isoDateDaysAgo(2),
            updated_at: isoDateDaysAgo(2),
        },
        {
            id: 'note-2',
            type: 'follow_up',
            content:
                'Invited to women fellowship. She plans to attend next week.',
            is_private: false,
            author_name: 'Grace N.',
            created_at: isoDateDaysAgo(7),
            updated_at: isoDateDaysAgo(5),
        },
        {
            id: 'note-3',
            type: 'general',
            content: 'Completed newcomer class and onboarding checklist.',
            is_private: false,
            author_name: 'Admin',
            created_at: isoDateDaysAgo(20),
            updated_at: isoDateDaysAgo(20),
        },
    ];

    const sampleActivity: PageProps['activity'] = {
        groups: [
            {
                id: 'group-1',
                name: 'Sunday Service',
                type: 'service',
                role: 'Member',
                joined_at: isoDateDaysAgo(540),
            },
            {
                id: 'group-2',
                name: 'Prayer Team',
                type: 'ministry',
                role: 'Volunteer',
                joined_at: isoDateDaysAgo(220),
            },
        ],
    };

    const sampleAttendance: PageProps['attendance'] = {
        attended_count: 34,
        last_services: [
            {
                id: 'svc-1',
                name: 'Sunday Worship',
                date: isoDateDaysAgo(3),
                status: 'present',
            },
            {
                id: 'svc-2',
                name: 'Midweek Prayer',
                date: isoDateDaysAgo(6),
                status: 'present',
            },
            {
                id: 'svc-3',
                name: 'Sunday Worship',
                date: isoDateDaysAgo(10),
                status: 'absent',
            },
        ],
    };

    const baseCan: PageProps['can'] = {
        update: false,
        manageNotes: false,
        delete: false,
        delete_blocked_reason: 'Mock mode is read-only.',
    };

    if (scenario === 'empty') {
        return {
            member: mockMember,
            notes: [],
            activity: { groups: [] },
            attendance: { attended_count: 0, last_services: [] },
            can: baseCan,
        };
    }

    if (scenario === 'locked') {
        return {
            member: { ...mockMember, membership_status: 'inactive' },
            notes: sampleNotes,
            activity: sampleActivity,
            attendance: sampleAttendance,
            can: {
                ...baseCan,
                delete_blocked_reason:
                    'Cannot delete in this scenario because this member is linked to protected records.',
            },
        };
    }

    return {
        member: mockMember,
        notes: sampleNotes,
        activity: sampleActivity,
        attendance: sampleAttendance,
        can: baseCan,
    };
}

export default function MemberShowPage({
    member,
    notes,
    activity,
    attendance,
    can,
}: PageProps) {
    const prefersReducedMotion = useReducedMotion();
    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [pendingDeleteNoteId, setPendingDeleteNoteId] = useState<
        string | null
    >(null);
    const mockScenario = useMemo(() => resolveMockMemberScenario(), []);
    const mockData = useMemo(
        () => buildMockMemberData(mockScenario, member.id),
        [mockScenario, member.id],
    );

    const pageMember = mockData?.member ?? member;
    const pageNotes = mockData?.notes ?? notes;
    const pageActivity = mockData?.activity ?? activity;
    const pageAttendance = mockData?.attendance ?? attendance;
    const pageCan = mockData?.can ?? can;

    const [isDeleteMemberDialogOpen, setIsDeleteMemberDialogOpen] =
        useState(false);
    const [editingDraft, setEditingDraft] = useState<NoteFormData>({
        type: 'general',
        content: '',
        is_private: false,
    });

    const noteForm = useForm<NoteFormData>({
        type: 'general',
        content: '',
        is_private: false,
    });

    const submitNote = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        noteForm.post(storeNote.url(pageMember.id), {
            preserveScroll: true,
            onSuccess: () => {
                noteForm.reset();
            },
        });
    };

    const startEdit = (note: MemberNoteRow) => {
        setEditingNoteId(note.id);
        setEditingDraft({
            type: note.type,
            content: note.content,
            is_private: note.is_private,
        });
    };

    const submitEdit = (noteId: string) => {
        router.put(updateNote.url([pageMember.id, noteId]), editingDraft, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingNoteId(null);
            },
        });
    };

    const deleteNote = (noteId: string) => {
        setPendingDeleteNoteId(noteId);
    };

    const confirmDeleteNote = () => {
        if (pendingDeleteNoteId === null) {
            return;
        }

        router.delete(destroyNote.url([pageMember.id, pendingDeleteNoteId]), {
            preserveScroll: true,
            onFinish: () => {
                setPendingDeleteNoteId(null);
            },
        });
    };

    const confirmDeleteMember = () => {
        router.delete(destroyMember.url(pageMember.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleteMemberDialogOpen(false);
            },
        });
    };

    const memberSinceLabel = useMemo(
        () => formatDuration(pageMember.joined_at),
        [pageMember.joined_at],
    );
    const joinedDateLabel = useMemo(
        () => formatDisplayDate(pageMember.joined_at),
        [pageMember.joined_at],
    );
    const birthDateLabel = useMemo(
        () => formatDisplayDate(pageMember.date_of_birth),
        [pageMember.date_of_birth],
    );
    const locationLine = [pageMember.city, pageMember.state]
        .filter(Boolean)
        .join(', ');
    const fullLocation =
        [pageMember.address, locationLine].filter(Boolean).join(' · ') ||
        locationLine ||
        pageMember.address ||
        null;

    return (
        <>
            <Head title={`${pageMember.display_name} — Member`} />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-6 pb-16 md:px-8 md:pt-8">
                <Link
                    href={index()}
                    prefetch
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <HugeiconsIcon
                        icon={ArrowLeft01Icon}
                        className="size-4"
                        aria-hidden
                    />
                    All members
                </Link>

                <motion.section
                    initial={
                        prefersReducedMotion ? undefined : { opacity: 0, y: 6 }
                    }
                    animate={
                        prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
                    }
                    transition={
                        prefersReducedMotion
                            ? undefined
                            : { duration: 0.3, ease: [0.23, 1, 0.32, 1] }
                    }
                    className="relative mt-8 overflow-hidden rounded-xl border border-border/80 bg-card/75 p-4 shadow-sm backdrop-blur-[1px] md:mt-10 md:p-6"
                >
                    <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/45 to-transparent" />

                    <header className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between md:gap-10">
                        <div className="flex min-w-0 flex-1 items-start gap-4 md:gap-5">
                            <MemberAvatar
                                member={pageMember}
                                size="lg"
                                className="size-20 text-xl shadow-sm"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <span
                                        aria-hidden
                                        className="size-1.5 rounded-full"
                                        style={{ background: 'var(--chart-1)' }}
                                    />
                                    <p className="text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                                        Member profile
                                    </p>
                                </div>

                                <h1 className="mt-1.5 font-heading text-3xl font-semibold tracking-tight text-balance md:text-4xl">
                                    {pageMember.display_name}
                                </h1>

                                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
                                    <StatusBadge
                                        status={pageMember.membership_status}
                                    />
                                    {pageMember.member_number && (
                                        <>
                                            <Dot />
                                            <span className="tabular-nums">
                                                #{pageMember.member_number}
                                            </span>
                                        </>
                                    )}
                                    <Dot />
                                    <span>
                                        {TYPE_LABEL[
                                            pageMember.membership_type
                                        ] ?? pageMember.membership_type}
                                    </span>
                                    {joinedDateLabel && (
                                        <>
                                            <Dot />
                                            <span>
                                                Joined {joinedDateLabel}
                                            </span>
                                        </>
                                    )}
                                </div>

                                <ContactLine
                                    email={pageMember.email}
                                    phone={pageMember.phone}
                                    location={fullLocation}
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1 md:flex-nowrap">
                            {(pageCan.delete ||
                                pageCan.delete_blocked_reason !== null) && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="min-h-10 gap-1.5 text-muted-foreground hover:text-destructive"
                                    disabled={!pageCan.delete}
                                    onClick={() =>
                                        setIsDeleteMemberDialogOpen(true)
                                    }
                                >
                                    <HugeiconsIcon
                                        icon={Delete01Icon}
                                        className="size-4"
                                        aria-hidden
                                    />
                                    Delete
                                </Button>
                            )}
                            {pageCan.update && (
                                <Link href={edit(pageMember.id)} prefetch>
                                    <Button
                                        size="sm"
                                        className="min-h-10 gap-1.5"
                                    >
                                        <HugeiconsIcon
                                            icon={Edit01Icon}
                                            className="size-4"
                                            aria-hidden
                                        />
                                        Edit member
                                    </Button>
                                </Link>
                            )}
                        </div>
                    </header>

                    {pageCan.delete_blocked_reason && (
                        <p className="mt-6 inline-flex items-start gap-2 text-sm text-amber-800 dark:text-amber-200">
                            <HugeiconsIcon
                                icon={LockIcon}
                                className="size-3.5 shrink-0"
                                aria-hidden
                            />
                            <span>{pageCan.delete_blocked_reason}</span>
                        </p>
                    )}

                    <div className="mt-8 grid grid-cols-2 divide-y divide-foreground/10 border-y border-foreground/10 md:grid-cols-4 md:divide-x md:divide-y-0">
                        <Stat
                            primary
                            value={pageAttendance.attended_count}
                            label="Services attended"
                        />
                        <Stat
                            value={pageActivity.groups.length}
                            label="Active groups"
                        />
                        <Stat value={pageNotes.length} label="Notes" />
                        <Stat value={memberSinceLabel} label="Member for" />
                    </div>
                </motion.section>

                <Tabs defaultValue="about" className="mt-10">
                    <TabsList variant="line" className="w-full justify-start">
                        <TabsTrigger value="about">About</TabsTrigger>
                        <TabsTrigger value="notes" className="gap-1.5">
                            Notes
                            <span className="rounded-full bg-foreground/6 px-1.5 py-0 text-[11px] font-medium text-muted-foreground tabular-nums">
                                {pageNotes.length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="activity">Activity</TabsTrigger>
                    </TabsList>

                    {/* ABOUT — open SectionRow layout, no cards */}
                    <TabsContent value="about" className="mt-6">
                        <SectionRow
                            label="Personal"
                            helper="The basics that identify them."
                        >
                            <FactGrid>
                                <Fact
                                    label="Full name"
                                    value={pageMember.full_name}
                                />
                                <Fact
                                    label="Gender"
                                    value={
                                        pageMember.gender
                                            ? capitalize(pageMember.gender)
                                            : null
                                    }
                                />
                                <Fact
                                    label="Age"
                                    value={
                                        pageMember.age
                                            ? String(pageMember.age)
                                            : null
                                    }
                                />
                                <Fact
                                    label="Date of birth"
                                    value={birthDateLabel}
                                />
                            </FactGrid>
                        </SectionRow>

                        <SectionRow
                            label="Membership"
                            helper="Their standing in the community."
                        >
                            <FactGrid>
                                <Fact
                                    label="Member number"
                                    value={pageMember.member_number}
                                    mono
                                />
                                <Fact
                                    label="Type"
                                    value={
                                        TYPE_LABEL[
                                            pageMember.membership_type
                                        ] ?? pageMember.membership_type
                                    }
                                />
                                <Fact label="Joined" value={joinedDateLabel} />
                            </FactGrid>
                        </SectionRow>

                        <SectionRow
                            label="Household"
                            helper="Family and other connections."
                        >
                            <FactGrid>
                                <Fact
                                    label="Family"
                                    value={pageMember.family?.name ?? null}
                                    icon={
                                        <HugeiconsIcon
                                            icon={Home01Icon}
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                    }
                                />
                                <Fact
                                    label="Birthday"
                                    value={birthDateLabel}
                                    icon={
                                        <HugeiconsIcon
                                            icon={Cake}
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                    }
                                />
                            </FactGrid>
                        </SectionRow>
                    </TabsContent>

                    {/* NOTES — composer + dashed-rail timeline, no per-note cards */}
                    <TabsContent value="notes" className="mt-8 space-y-10">
                        {pageCan.manageNotes && (
                            <form
                                onSubmit={submitNote}
                                className="rounded-lg bg-foreground/2.5 p-4 ring-1 ring-foreground/5 ring-inset md:p-5"
                            >
                                <div className="flex items-baseline justify-between gap-3">
                                    <p className="text-sm font-medium">
                                        Add a note
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Pastoral context, prayer requests,
                                        follow-ups.
                                    </p>
                                </div>

                                <Field className="mt-3">
                                    <FieldLabel className="sr-only">
                                        Content
                                    </FieldLabel>
                                    <FieldContent>
                                        <Textarea
                                            value={noteForm.data.content}
                                            onChange={(event) =>
                                                noteForm.setData(
                                                    'content',
                                                    event.target.value,
                                                )
                                            }
                                            placeholder="What do you want to remember?"
                                            rows={3}
                                            className="bg-background"
                                        />
                                        <FieldError
                                            errors={[
                                                {
                                                    message:
                                                        noteForm.errors.content,
                                                },
                                            ]}
                                        />
                                    </FieldContent>
                                </Field>

                                <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <Field className="w-44">
                                            <FieldLabel className="sr-only">
                                                Type
                                            </FieldLabel>
                                            <FieldContent>
                                                <Select
                                                    value={noteForm.data.type}
                                                    onValueChange={(value) =>
                                                        noteForm.setData(
                                                            'type',
                                                            value as NoteType,
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger className="bg-background">
                                                        <SelectValue placeholder="Select note type" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {NOTE_TYPES.map(
                                                            (type) => (
                                                                <SelectItem
                                                                    key={
                                                                        type.value
                                                                    }
                                                                    value={
                                                                        type.value
                                                                    }
                                                                >
                                                                    {type.label}
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </FieldContent>
                                        </Field>

                                        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground/80">
                                            <input
                                                type="checkbox"
                                                checked={
                                                    noteForm.data.is_private
                                                }
                                                onChange={(event) =>
                                                    noteForm.setData(
                                                        'is_private',
                                                        event.target.checked,
                                                    )
                                                }
                                                className="size-4 rounded border-foreground/20 accent-foreground"
                                            />
                                            Private
                                        </label>
                                    </div>

                                    <Button
                                        type="submit"
                                        size="sm"
                                        disabled={
                                            noteForm.processing ||
                                            noteForm.data.content.trim()
                                                .length === 0
                                        }
                                        className="gap-1.5"
                                    >
                                        <HugeiconsIcon
                                            icon={Plus}
                                            className="size-4"
                                            aria-hidden
                                        />
                                        Add note
                                    </Button>
                                </div>
                            </form>
                        )}

                        {pageNotes.length === 0 ? (
                            <EmptyLine
                                title="No notes yet"
                                description={
                                    pageCan.manageNotes
                                        ? 'Write the first note above — anything future-you should know.'
                                        : 'Nothing has been recorded for this member.'
                                }
                            />
                        ) : (
                            <ol className="relative space-y-8 border-l border-dashed border-foreground/15 pl-6">
                                {pageNotes.map((note) => (
                                    <li key={note.id} className="relative">
                                        <span
                                            aria-hidden
                                            className="absolute top-1.5 -left-6.75 size-2.5 rounded-full ring-4 ring-background"
                                            style={{
                                                background: 'var(--chart-1)',
                                            }}
                                        />

                                        {editingNoteId === note.id ? (
                                            <div className="space-y-3">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <div className="w-44">
                                                        <Select
                                                            value={
                                                                editingDraft.type
                                                            }
                                                            onValueChange={(
                                                                value,
                                                            ) =>
                                                                setEditingDraft(
                                                                    (
                                                                        current,
                                                                    ) => ({
                                                                        ...current,
                                                                        type: value as NoteType,
                                                                    }),
                                                                )
                                                            }
                                                        >
                                                            <SelectTrigger>
                                                                <SelectValue placeholder="Select note type" />
                                                            </SelectTrigger>
                                                            <SelectContent>
                                                                {NOTE_TYPES.map(
                                                                    (type) => (
                                                                        <SelectItem
                                                                            key={
                                                                                type.value
                                                                            }
                                                                            value={
                                                                                type.value
                                                                            }
                                                                        >
                                                                            {
                                                                                type.label
                                                                            }
                                                                        </SelectItem>
                                                                    ),
                                                                )}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground/80">
                                                        <input
                                                            type="checkbox"
                                                            checked={
                                                                editingDraft.is_private
                                                            }
                                                            onChange={(event) =>
                                                                setEditingDraft(
                                                                    (
                                                                        current,
                                                                    ) => ({
                                                                        ...current,
                                                                        is_private:
                                                                            event
                                                                                .target
                                                                                .checked,
                                                                    }),
                                                                )
                                                            }
                                                            className="size-4 rounded border-foreground/20 accent-foreground"
                                                        />
                                                        Private
                                                    </label>
                                                </div>

                                                <Textarea
                                                    value={editingDraft.content}
                                                    onChange={(event) =>
                                                        setEditingDraft(
                                                            (current) => ({
                                                                ...current,
                                                                content:
                                                                    event.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                    rows={4}
                                                />

                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        type="button"
                                                        size="sm"
                                                        onClick={() =>
                                                            submitEdit(note.id)
                                                        }
                                                    >
                                                        Save changes
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() =>
                                                            setEditingNoteId(
                                                                null,
                                                            )
                                                        }
                                                    >
                                                        Cancel
                                                    </Button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="group/note rounded-lg px-2 py-1.5 transition-colors duration-150 md:px-3 md:py-2 md:hover:bg-muted/35">
                                                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs text-muted-foreground">
                                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                                        <span className="font-medium tracking-wider text-foreground/70 uppercase">
                                                            {NOTE_TYPE_LABEL[
                                                                note.type
                                                            ] ?? note.type}
                                                        </span>
                                                        {note.is_private && (
                                                            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                                                                <HugeiconsIcon
                                                                    icon={
                                                                        LockIcon
                                                                    }
                                                                    className="size-3"
                                                                    aria-hidden
                                                                />
                                                                Private
                                                            </span>
                                                        )}
                                                        <span
                                                            aria-hidden
                                                            className="text-foreground/25"
                                                        >
                                                            &bull;
                                                        </span>
                                                        <span>
                                                            {note.author_name ??
                                                                'Unknown'}{' '}
                                                            &middot;{' '}
                                                            {note.created_at ??
                                                                '—'}
                                                        </span>
                                                    </div>

                                                    {pageCan.manageNotes && (
                                                        <div className="flex items-center gap-0.5 md:opacity-0 md:transition-opacity md:group-hover/note:opacity-100 md:focus-within:opacity-100">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                className="h-8 px-2 text-xs"
                                                                onClick={() =>
                                                                    startEdit(
                                                                        note,
                                                                    )
                                                                }
                                                            >
                                                                Edit
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-8 text-muted-foreground hover:text-destructive"
                                                                onClick={() =>
                                                                    deleteNote(
                                                                        note.id,
                                                                    )
                                                                }
                                                                aria-label="Delete note"
                                                            >
                                                                <HugeiconsIcon
                                                                    icon={
                                                                        Delete01Icon
                                                                    }
                                                                    className="size-3.5"
                                                                    aria-hidden
                                                                />
                                                            </Button>
                                                        </div>
                                                    )}
                                                </div>
                                                <p className="mt-1.5 text-sm leading-relaxed text-pretty whitespace-pre-wrap text-foreground/90">
                                                    {note.content}
                                                </p>
                                            </div>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </TabsContent>

                    {/* ACTIVITY — open lists with hairline rows */}
                    <TabsContent value="activity" className="mt-8 space-y-12">
                        <ActivitySection
                            title="Active groups"
                            count={pageActivity.groups.length}
                            emptyText="Not part of any group yet."
                        >
                            {pageActivity.groups.map((group) => (
                                <ActivityRow
                                    key={group.id}
                                    primary={group.name}
                                    secondary={
                                        [group.type, group.role]
                                            .filter(Boolean)
                                            .join(' · ') || 'Member'
                                    }
                                    trailing={
                                        group.joined_at
                                            ? `since ${group.joined_at}`
                                            : null
                                    }
                                />
                            ))}
                        </ActivitySection>

                        <ActivitySection
                            title="Recent services"
                            count={`${pageAttendance.attended_count} total`}
                            emptyText="No service attendance recorded yet."
                        >
                            {pageAttendance.last_services.map((service) => (
                                <ActivityRow
                                    key={service.id}
                                    primary={service.name}
                                    secondary={capitalize(service.status)}
                                    trailing={service.date}
                                />
                            ))}
                        </ActivitySection>
                    </TabsContent>
                </Tabs>
            </div>

            <DeleteMemberDialog
                member={pageMember}
                confirmDeleteMember={confirmDeleteMember}
                confirmDeleteNote={confirmDeleteNote}
                isDeleteMemberDialogOpen={isDeleteMemberDialogOpen}
                pendingDeleteNoteId={pendingDeleteNoteId}
                setPendingDeleteNoteId={setPendingDeleteNoteId}
                setIsDeleteMemberDialogOpen={setIsDeleteMemberDialogOpen}
            />
        </>
    );
}

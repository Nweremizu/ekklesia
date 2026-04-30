import { ArrowLeft01Icon, Check } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { show, update } from '@/actions/App/Http/Controllers/GroupController';
import {
    MEETING_DAY_OPTIONS,
    TYPE_OPTIONS,
    TYPE_STYLES,
} from '@/components/groups/constants';
import { GroupAvatar } from '@/components/groups/group-avatar';
import {
    Field,
    FieldContent,
    FieldError,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type { GroupLeaderOption, GroupParentOption, GroupType } from '@/types';

interface GroupEdit {
    id: string;
    name: string;
    type: GroupType;
    description: string | null;
    is_active: boolean;
    leader: { id: string; display_name: string } | null;
    parent: { id: string; name: string } | null;
    meeting_day: string | null;
    meeting_time: string | null;
    meeting_location: string | null;
}

interface PageProps {
    group: GroupEdit;
    parents: GroupParentOption[];
    leaders: GroupLeaderOption[];
}

type FormData = {
    name: string;
    type: GroupType;
    description: string;
    leader_id: string;
    parent_group_id: string;
    is_active: boolean;
    meeting_day: string;
    meeting_time: string;
    meeting_location: string;
};

const NONE = '__none__';

const TYPE_LABEL = Object.fromEntries(
    TYPE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<GroupType, string>;

export default function GroupEditPage({ group, parents, leaders }: PageProps) {
    const initial: FormData = useMemo(
        () => ({
            name: group.name,
            type: group.type,
            description: group.description ?? '',
            leader_id: group.leader?.id ?? '',
            parent_group_id: group.parent?.id ?? '',
            is_active: group.is_active,
            meeting_day: group.meeting_day ?? '',
            meeting_time: group.meeting_time ?? '',
            meeting_location: group.meeting_location ?? '',
        }),
        [group],
    );

    const form = useForm<FormData>(initial);
    const [baseline, setBaseline] = useState<FormData>(initial);
    const [justSaved, setJustSaved] = useState(false);

    const dirtyFields = useMemo(
        () =>
            (Object.keys(form.data) as (keyof FormData)[]).filter(
                (key) => form.data[key] !== baseline[key],
            ),
        [baseline, form.data],
    );
    const isDirty = dirtyFields.length > 0;

    useEffect(() => {
        if (!justSaved) {
            return;
        }

        const timer = window.setTimeout(() => setJustSaved(false), 2200);

        return () => window.clearTimeout(timer);
    }, [justSaved]);

    useEffect(() => {
        if (!isDirty) {
            return;
        }

        const handler = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };

        window.addEventListener('beforeunload', handler);

        return () => window.removeEventListener('beforeunload', handler);
    }, [isDirty]);

    const save = () => {
        form.put(update.url(group.id), {
            preserveScroll: true,
            onSuccess: () => {
                setBaseline({ ...form.data });
                setJustSaved(true);
            },
        });
    };

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        save();
    };

    const discard = () => {
        form.setData(initial);
    };

    const typeStyles = TYPE_STYLES[form.data.type] ?? TYPE_STYLES[group.type];

    return (
        <>
            <Head title={`Edit ${group.name}`} />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-4 pb-28 md:p-8 md:pb-32">
                <Link
                    href={show(group.id)}
                    prefetch
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <HugeiconsIcon
                        icon={ArrowLeft01Icon}
                        className="size-4"
                        aria-hidden
                    />
                    Back to details
                </Link>

                <motion.header
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                    className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5"
                >
                    <GroupAvatar
                        name={form.data.name || group.name}
                        type={form.data.type}
                        size="lg"
                        className="size-16 text-xl shadow-sm"
                    />
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span
                                aria-hidden
                                className={cn(
                                    'size-1.5 rounded-full',
                                    typeStyles.dot,
                                )}
                            />
                            <p className="text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                                Editing group
                            </p>
                        </div>
                        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-balance">
                            {form.data.name || group.name}
                        </h1>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
                            <span
                                className={cn('font-medium', typeStyles.text)}
                            >
                                {TYPE_LABEL[form.data.type]}
                            </span>
                            <span aria-hidden className="text-foreground/25">
                                &bull;
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    aria-hidden
                                    className={
                                        form.data.is_active
                                            ? 'size-1.5 rounded-full bg-emerald-500'
                                            : 'size-1.5 rounded-full bg-zinc-400'
                                    }
                                />
                                {form.data.is_active ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                    </div>
                </motion.header>

                <form
                    onSubmit={submit}
                    className="flex flex-col gap-0"
                    noValidate
                >
                    <SectionRow
                        label="Identity"
                        helper="How this group shows up across the directory."
                    >
                        <Field>
                            <FieldLabel htmlFor="name">Name</FieldLabel>
                            <FieldContent>
                                <Input
                                    id="name"
                                    autoComplete="off"
                                    value={form.data.name}
                                    aria-invalid={
                                        Boolean(form.errors.name) || undefined
                                    }
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                />
                                <FieldError
                                    errors={[{ message: form.errors.name }]}
                                />
                            </FieldContent>
                        </Field>

                        <Row>
                            <Field className="flex-1 sm:max-w-xs">
                                <FieldLabel>Type</FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={form.data.type}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'type',
                                                value as GroupType,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TYPE_OPTIONS.map((option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <span
                                                            aria-hidden
                                                            className={cn(
                                                                'size-1.5 rounded-full',
                                                                TYPE_STYLES[
                                                                    option.value
                                                                ].dot,
                                                            )}
                                                        />
                                                        {option.label}
                                                    </span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FieldError
                                        errors={[{ message: form.errors.type }]}
                                    />
                                </FieldContent>
                            </Field>

                            <ActiveToggle
                                checked={form.data.is_active}
                                onCheckedChange={(value) =>
                                    form.setData('is_active', value)
                                }
                            />
                        </Row>

                        <Field>
                            <FieldLabel htmlFor="description">
                                Description <Optional />
                            </FieldLabel>
                            <FieldContent>
                                <Textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    rows={3}
                                />
                                <FieldError
                                    errors={[
                                        { message: form.errors.description },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </SectionRow>

                    <SectionRow
                        label="Leadership & hierarchy"
                        helper="Who runs it and where it sits in the wider structure."
                    >
                        <Field>
                            <FieldLabel>
                                Leader <Optional />
                            </FieldLabel>
                            <FieldContent>
                                <Select
                                    value={form.data.leader_id || NONE}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'leader_id',
                                            value === NONE
                                                ? ''
                                                : (value as string),
                                        )
                                    }
                                >
                                    <SelectTrigger className="sm:max-w-sm">
                                        <SelectValue placeholder="Select leader" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={NONE}>
                                            No leader
                                        </SelectItem>
                                        {leaders.map((leader) => (
                                            <SelectItem
                                                key={leader.id}
                                                value={leader.id}
                                            >
                                                {leader.display_name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    errors={[
                                        { message: form.errors.leader_id },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>
                                Parent group <Optional />
                            </FieldLabel>
                            <FieldContent>
                                <Select
                                    value={form.data.parent_group_id || NONE}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'parent_group_id',
                                            value === NONE
                                                ? ''
                                                : (value as string),
                                        )
                                    }
                                >
                                    <SelectTrigger className="sm:max-w-sm">
                                        <SelectValue placeholder="Select parent" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={NONE}>
                                            No parent
                                        </SelectItem>
                                        {parents.map((parent) => (
                                            <SelectItem
                                                key={parent.id}
                                                value={parent.id}
                                            >
                                                {parent.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                form.errors.parent_group_id,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </SectionRow>

                    <SectionRow
                        label="Meeting"
                        helper="When and where the group gathers."
                    >
                        <Row>
                            <Field className="flex-1 basis-44">
                                <FieldLabel>
                                    Day <Optional />
                                </FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={form.data.meeting_day || NONE}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'meeting_day',
                                                value === NONE
                                                    ? ''
                                                    : (value as string),
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Not set" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={NONE}>
                                                Not set
                                            </SelectItem>
                                            {MEETING_DAY_OPTIONS.map(
                                                (option) => (
                                                    <SelectItem
                                                        key={option.value}
                                                        value={option.value}
                                                    >
                                                        {option.label}
                                                    </SelectItem>
                                                ),
                                            )}
                                        </SelectContent>
                                    </Select>
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    form.errors.meeting_day,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field className="flex-1 basis-36 sm:max-w-40">
                                <FieldLabel htmlFor="meeting_time">
                                    Time <Optional />
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="meeting_time"
                                        type="time"
                                        value={form.data.meeting_time}
                                        onChange={(event) =>
                                            form.setData(
                                                'meeting_time',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    form.errors.meeting_time,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </Row>

                        <Field>
                            <FieldLabel htmlFor="meeting_location">
                                Location <Optional />
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="meeting_location"
                                    autoComplete="off"
                                    placeholder="e.g. Main Hall, Room 204"
                                    value={form.data.meeting_location}
                                    onChange={(event) =>
                                        form.setData(
                                            'meeting_location',
                                            event.target.value,
                                        )
                                    }
                                />
                                <FieldError
                                    errors={[
                                        {
                                            message:
                                                form.errors.meeting_location,
                                        },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </SectionRow>

                    <button
                        type="submit"
                        className="sr-only"
                        aria-hidden
                        tabIndex={-1}
                    >
                        Save
                    </button>
                </form>
            </div>

            <AnimatePresence>
                {(isDirty || justSaved) && (
                    <motion.div
                        initial={{ y: 24, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 16, opacity: 0 }}
                        transition={{
                            duration: isDirty ? 0.22 : 0.16,
                            ease: [0.23, 1, 0.32, 1],
                        }}
                        className="fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-4 motion-reduce:transform-none"
                    >
                        <div className="flex w-full max-w-xl items-center justify-between gap-4 rounded-xl bg-foreground/95 px-4 py-2.5 pl-5 text-background shadow-lg backdrop-blur">
                            <p className="flex items-center gap-2 text-sm">
                                {justSaved && !isDirty ? (
                                    <>
                                        <HugeiconsIcon
                                            icon={Check}
                                            className="size-4 text-emerald-400"
                                            aria-hidden
                                        />
                                        <span>Saved</span>
                                    </>
                                ) : (
                                    <>
                                        <span
                                            aria-hidden
                                            className="size-1.5 rounded-full"
                                            style={{
                                                background: 'var(--chart-1)',
                                            }}
                                        />
                                        <span>
                                            <span className="tabular-nums">
                                                {dirtyFields.length}
                                            </span>{' '}
                                            unsaved{' '}
                                            {dirtyFields.length === 1
                                                ? 'change'
                                                : 'changes'}
                                        </span>
                                    </>
                                )}
                            </p>

                            {isDirty && (
                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={discard}
                                        disabled={form.processing}
                                        className="rounded-md px-3 py-1.5 text-sm text-background/70 transition-colors hover:bg-background/10 hover:text-background disabled:opacity-40"
                                    >
                                        Discard
                                    </button>
                                    <button
                                        type="button"
                                        onClick={save}
                                        disabled={form.processing}
                                        className="rounded-md bg-background px-3 py-1.5 text-sm font-medium text-foreground shadow-sm transition-[background,transform] duration-150 hover:bg-background/90 active:scale-[0.98] disabled:opacity-60"
                                    >
                                        {form.processing
                                            ? 'Saving…'
                                            : 'Save changes'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

GroupEditPage.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Groups', href: '/groups' },
            { title: 'Edit', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);

function SectionRow({
    label,
    helper,
    children,
}: {
    label: string;
    helper: string;
    children: ReactNode;
}) {
    return (
        <section className="group relative grid gap-5 border-t border-foreground/10 py-8 first:border-t-0 first:pt-0 md:grid-cols-[220px_1fr] md:gap-10 lg:grid-cols-[240px_1fr]">
            <span
                aria-hidden
                className={cn(
                    'pointer-events-none absolute top-8 left-0 h-8 w-0.5 origin-top scale-y-0 rounded-full opacity-0 transition-[transform,opacity] duration-200 ease-out',
                    'group-focus-within:scale-y-100 group-focus-within:opacity-100 motion-reduce:transition-none',
                )}
                style={{ background: 'var(--chart-1)' }}
            />
            <div className="md:pl-3">
                <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
                    {label}
                </h2>
                <p className="mt-1 text-sm text-pretty text-muted-foreground">
                    {helper}
                </p>
            </div>
            <div className="flex flex-col gap-5">{children}</div>
        </section>
    );
}

function Row({ children }: { children: ReactNode }) {
    return <div className="flex flex-wrap gap-4 *:min-w-0">{children}</div>;
}

function Optional() {
    return (
        <span className="ml-1 align-middle text-[11px] font-normal text-muted-foreground">
            optional
        </span>
    );
}

function ActiveToggle({
    checked,
    onCheckedChange,
}: {
    checked: boolean;
    onCheckedChange: (value: boolean) => void;
}) {
    return (
        <label
            htmlFor="is_active"
            className="flex flex-1 basis-56 cursor-pointer items-center justify-between gap-4 self-end rounded-lg border border-foreground/10 px-3.5 py-2.5 transition-colors hover:bg-foreground/2"
        >
            <span className="min-w-0">
                <span className="block text-sm font-medium">
                    Group is active
                </span>
                <span className="block text-xs text-muted-foreground">
                    {checked
                        ? 'Visible across the directory.'
                        : 'Hidden from active group lists.'}
                </span>
            </span>
            <Switch
                id="is_active"
                checked={checked}
                onCheckedChange={onCheckedChange}
            />
        </label>
    );
}

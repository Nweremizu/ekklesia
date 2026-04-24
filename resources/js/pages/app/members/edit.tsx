import {
    ArrowLeft01Icon,
    Calendar01Icon,
    Check,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { show, update } from '@/actions/App/Http/Controllers/MemberController';
import {
    GENDER_OPTIONS,
    STATUS_OPTIONS,
    TYPE_OPTIONS,
    formatIsoDate,
    toIsoDate,
} from '@/components/members/utils';
import { MemberAvatar } from '@/components/members/view/member-avatar';
import { StatusBadge } from '@/components/members/view/status-badge';
import { Calendar } from '@/components/ui/calendar';
import {
    Field,
    FieldContent,
    FieldError,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { cn } from '@/lib/utils';
import type {
    FamilyOption,
    Gender,
    MembershipStatus,
    MembershipType,
} from '@/types';

interface MemberEdit {
    id: string;
    first_name: string;
    last_name: string;
    middle_name: string | null;
    display_name: string;
    member_number: string | null;
    profile_photo_url: string;
    email: string | null;
    phone: string | null;
    gender: Gender | null;
    city: string | null;
    state: string | null;
    address: string | null;
    date_of_birth: string | null;
    membership_status: MembershipStatus;
    membership_type: MembershipType;
    joined_at: string | null;
    family: { id: string; name: string } | null;
}

interface PageProps {
    member: MemberEdit;
    families: FamilyOption[];
}

type FormData = {
    first_name: string;
    last_name: string;
    middle_name: string;
    email: string;
    phone: string;
    gender: Gender | '';
    city: string;
    state: string;
    address: string;
    date_of_birth: string;
    membership_status: MembershipStatus;
    membership_type: MembershipType;
    joined_at: string;
    family_id: string;
};

const NONE = '__none__';

export default function MemberEditPage({ member, families }: PageProps) {
    const initial: FormData = useMemo(
        () => ({
            first_name: member.first_name,
            last_name: member.last_name,
            middle_name: member.middle_name ?? '',
            email: member.email ?? '',
            phone: member.phone ?? '',
            gender: member.gender ?? '',
            city: member.city ?? '',
            state: member.state ?? '',
            address: member.address ?? '',
            date_of_birth: member.date_of_birth ?? '',
            membership_status: member.membership_status,
            membership_type: member.membership_type,
            joined_at: member.joined_at ?? '',
            family_id: member.family?.id ?? '',
        }),
        [member],
    );

    const form = useForm<FormData>(initial);
    const [baseline, setBaseline] = useState<FormData>(initial);
    const [justSaved, setJustSaved] = useState(false);
    const [dateOfBirthOpen, setDateOfBirthOpen] = useState(false);
    const [joinedAtOpen, setJoinedAtOpen] = useState(false);

    const parseIsoDate = (value: string): Date | undefined => {
        if (!value) {
            return undefined;
        }

        const parsed = new Date(`${value}T00:00:00`);

        return Number.isNaN(parsed.getTime()) ? undefined : parsed;
    };

    const dirtyFields = useMemo(
        () =>
            (Object.keys(form.data) as (keyof FormData)[]).filter(
                (key) => form.data[key] !== baseline[key],
            ),
        [form.data, baseline],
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

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        form.put(update.url(member.id), {
            preserveScroll: true,
            onSuccess: () => {
                setBaseline({ ...form.data });
                setJustSaved(true);
            },
        });
    };

    const discard = () => {
        form.setData(initial);
    };

    return (
        <>
            <Head title={`Edit ${member.display_name}`} />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 p-4 pb-28 md:p-8 md:pb-32">
                {/* Back link */}
                <Link
                    href={show(member.id)}
                    prefetch
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <HugeiconsIcon
                        icon={ArrowLeft01Icon}
                        className="size-4"
                        aria-hidden
                    />
                    Back to profile
                </Link>

                {/* Header — avatar + name + meta, no card */}
                <motion.header
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                    className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5"
                >
                    <MemberAvatar
                        member={member}
                        size="lg"
                        className="size-16 text-xl shadow-sm"
                    />
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span
                                aria-hidden
                                className="size-1.5 rounded-full"
                                style={{ background: 'var(--chart-1)' }}
                            />
                            <p className="text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
                                Editing profile
                            </p>
                        </div>
                        <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight text-balance">
                            {member.display_name}
                        </h1>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
                            <StatusBadge status={member.membership_status} />
                            {member.member_number && (
                                <>
                                    <span
                                        aria-hidden
                                        className="text-foreground/25"
                                    >
                                        &bull;
                                    </span>
                                    <span className="tabular-nums">
                                        #{member.member_number}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </motion.header>

                {/* Form — sections separated by hairline rules, not cards */}
                <form
                    onSubmit={submit}
                    className="flex flex-col gap-0"
                    noValidate
                >
                    <SectionRow
                        label="Identity"
                        helper="How this person appears across the directory."
                    >
                        <Row>
                            <Field className="flex-1">
                                <FieldLabel htmlFor="first_name">
                                    First name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="first_name"
                                        autoComplete="given-name"
                                        value={form.data.first_name}
                                        aria-invalid={
                                            Boolean(form.errors.first_name) ||
                                            undefined
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                'first_name',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            { message: form.errors.first_name },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field className="flex-1">
                                <FieldLabel htmlFor="last_name">
                                    Last name
                                </FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="last_name"
                                        autoComplete="family-name"
                                        value={form.data.last_name}
                                        aria-invalid={
                                            Boolean(form.errors.last_name) ||
                                            undefined
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                'last_name',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            { message: form.errors.last_name },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </Row>

                        <Field>
                            <FieldLabel htmlFor="middle_name">
                                Middle name <Optional />
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="middle_name"
                                    autoComplete="additional-name"
                                    value={form.data.middle_name}
                                    onChange={(event) =>
                                        form.setData(
                                            'middle_name',
                                            event.target.value,
                                        )
                                    }
                                    className="sm:max-w-sm"
                                />
                                <FieldError
                                    errors={[
                                        { message: form.errors.middle_name },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <Row>
                            <Field className="flex-1 sm:max-w-48">
                                <FieldLabel>Gender</FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={form.data.gender || NONE}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'gender',
                                                value === NONE
                                                    ? ''
                                                    : (value as Gender),
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value={NONE}>
                                                Not specified
                                            </SelectItem>
                                            {GENDER_OPTIONS.map((option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FieldError
                                        errors={[
                                            { message: form.errors.gender },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field className="flex-1 sm:max-w-56">
                                <FieldLabel htmlFor="date_of_birth">
                                    Date of birth <Optional />
                                </FieldLabel>
                                <FieldContent>
                                    <Popover
                                        open={dateOfBirthOpen}
                                        onOpenChange={setDateOfBirthOpen}
                                    >
                                        <PopoverTrigger
                                            id="date_of_birth"
                                            className={`flex h-9 w-full items-center justify-between rounded-[min(var(--radius-md),12px)] border border-input bg-transparent px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 ${!form.data.date_of_birth ? 'text-muted-foreground' : ''}`}
                                        >
                                            <span>
                                                {form.data.date_of_birth
                                                    ? formatIsoDate(
                                                          form.data
                                                              .date_of_birth,
                                                      )
                                                    : 'Select date of birth'}
                                            </span>
                                            <HugeiconsIcon
                                                icon={Calendar01Icon}
                                                className="size-4"
                                                aria-hidden
                                            />
                                        </PopoverTrigger>
                                        <PopoverContent
                                            align="start"
                                            className="w-auto p-0"
                                        >
                                            <Calendar
                                                mode="single"
                                                selected={parseIsoDate(
                                                    form.data.date_of_birth,
                                                )}
                                                onSelect={(date) => {
                                                    if (!date) {
                                                        return;
                                                    }

                                                    form.setData(
                                                        'date_of_birth',
                                                        toIsoDate(date),
                                                    );
                                                    setDateOfBirthOpen(false);
                                                }}
                                                disabled={{ after: new Date() }}
                                            />
                                            {form.data.date_of_birth && (
                                                <div className="border-t px-3 py-1">
                                                    <button
                                                        type="button"
                                                        className="w-full rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                                        onClick={() =>
                                                            form.setData(
                                                                'date_of_birth',
                                                                '',
                                                            )
                                                        }
                                                    >
                                                        Clear date
                                                    </button>
                                                </div>
                                            )}
                                        </PopoverContent>
                                    </Popover>
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    form.errors.date_of_birth,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </Row>
                    </SectionRow>

                    <SectionRow
                        label="Contact"
                        helper="Where and how to reach them."
                    >
                        <Row>
                            <Field className="flex-1 basis-72">
                                <FieldLabel htmlFor="email">Email</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="email"
                                        type="email"
                                        autoComplete="email"
                                        inputMode="email"
                                        value={form.data.email}
                                        aria-invalid={
                                            Boolean(form.errors.email) ||
                                            undefined
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                'email',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            { message: form.errors.email },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field className="flex-1 basis-56">
                                <FieldLabel htmlFor="phone">Phone</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="phone"
                                        type="tel"
                                        autoComplete="tel"
                                        inputMode="tel"
                                        value={form.data.phone}
                                        aria-invalid={
                                            Boolean(form.errors.phone) ||
                                            undefined
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                'phone',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            { message: form.errors.phone },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </Row>

                        <Field>
                            <FieldLabel htmlFor="address">
                                Address <Optional />
                            </FieldLabel>
                            <FieldContent>
                                <Input
                                    id="address"
                                    autoComplete="street-address"
                                    value={form.data.address}
                                    onChange={(event) =>
                                        form.setData(
                                            'address',
                                            event.target.value,
                                        )
                                    }
                                />
                                <FieldError
                                    errors={[{ message: form.errors.address }]}
                                />
                            </FieldContent>
                        </Field>

                        <Row>
                            <Field className="flex-1 basis-60">
                                <FieldLabel htmlFor="city">City</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="city"
                                        autoComplete="address-level2"
                                        value={form.data.city}
                                        onChange={(event) =>
                                            form.setData(
                                                'city',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[{ message: form.errors.city }]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field className="flex-1 basis-40 sm:max-w-48">
                                <FieldLabel htmlFor="state">State</FieldLabel>
                                <FieldContent>
                                    <Input
                                        id="state"
                                        autoComplete="address-level1"
                                        value={form.data.state}
                                        onChange={(event) =>
                                            form.setData(
                                                'state',
                                                event.target.value,
                                            )
                                        }
                                    />
                                    <FieldError
                                        errors={[
                                            { message: form.errors.state },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </Row>
                    </SectionRow>

                    <SectionRow
                        label="Membership"
                        helper="Their standing and where they sit in the family tree."
                    >
                        <Row>
                            <Field className="flex-1 basis-44">
                                <FieldLabel>Status</FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={form.data.membership_status}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'membership_status',
                                                value as MembershipStatus,
                                            )
                                        }
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {STATUS_OPTIONS.map((option) => (
                                                <SelectItem
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    form.errors
                                                        .membership_status,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>

                            <Field className="flex-1 basis-44">
                                <FieldLabel>Type</FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={form.data.membership_type}
                                        onValueChange={(value) =>
                                            form.setData(
                                                'membership_type',
                                                value as MembershipType,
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
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    form.errors.membership_type,
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </Row>

                        <Field>
                            <FieldLabel htmlFor="joined_at">
                                Joined on <Optional />
                            </FieldLabel>
                            <FieldContent>
                                <Popover
                                    open={joinedAtOpen}
                                    onOpenChange={setJoinedAtOpen}
                                >
                                    <PopoverTrigger
                                        id="joined_at"
                                        className={`flex h-9 w-full items-center justify-between rounded-[min(var(--radius-md),12px)] border border-input bg-transparent px-3 text-sm shadow-xs transition-[color,box-shadow] outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:max-w-56 ${!form.data.joined_at ? 'text-muted-foreground' : ''}`}
                                    >
                                        <span>
                                            {form.data.joined_at
                                                ? formatIsoDate(
                                                      form.data.joined_at,
                                                  )
                                                : 'Select join date'}
                                        </span>
                                        <HugeiconsIcon
                                            icon={Calendar01Icon}
                                            className="size-4"
                                            aria-hidden
                                        />
                                    </PopoverTrigger>
                                    <PopoverContent
                                        align="start"
                                        className="w-auto p-0"
                                    >
                                        <Calendar
                                            mode="single"
                                            selected={parseIsoDate(
                                                form.data.joined_at,
                                            )}
                                            onSelect={(date) => {
                                                if (!date) {
                                                    return;
                                                }

                                                form.setData(
                                                    'joined_at',
                                                    toIsoDate(date),
                                                );
                                                setJoinedAtOpen(false);
                                            }}
                                            disabled={{ after: new Date() }}
                                        />
                                        {form.data.joined_at && (
                                            <div className="border-t px-3 py-1">
                                                <button
                                                    type="button"
                                                    className="w-full rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                                    onClick={() =>
                                                        form.setData(
                                                            'joined_at',
                                                            '',
                                                        )
                                                    }
                                                >
                                                    Clear date
                                                </button>
                                            </div>
                                        )}
                                    </PopoverContent>
                                </Popover>
                                <FieldError
                                    errors={[
                                        { message: form.errors.joined_at },
                                    ]}
                                />
                            </FieldContent>
                        </Field>

                        <Field>
                            <FieldLabel>
                                Family <Optional />
                            </FieldLabel>
                            <FieldContent>
                                <Select
                                    value={form.data.family_id || NONE}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'family_id',
                                            value === NONE
                                                ? ''
                                                : (value as string),
                                        )
                                    }
                                >
                                    <SelectTrigger className="sm:max-w-sm">
                                        <SelectValue placeholder="Select family" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value={NONE}>
                                            No family
                                        </SelectItem>
                                        {families.map((family) => (
                                            <SelectItem
                                                key={family.id}
                                                value={family.id}
                                            >
                                                {family.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError
                                    errors={[
                                        { message: form.errors.family_id },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </SectionRow>

                    {/* Hidden submit so Enter key in inputs submits the form */}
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

            {/* Sticky save bar — only when dirty or just saved */}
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
                                        onClick={() =>
                                            form.put(update.url(member.id), {
                                                preserveScroll: true,
                                                onSuccess: () => {
                                                    setBaseline({
                                                        ...form.data,
                                                    });
                                                    setJustSaved(true);
                                                },
                                            })
                                        }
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

MemberEditPage.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Members', href: '/members' },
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
            {/* Focus-within accent bar — signature detail */}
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

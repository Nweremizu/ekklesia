import {
    Add01Icon,
    ArrowReloadHorizontalIcon,
    Cancel01Icon,
    MailAdd01Icon,
    Search01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { startTransition, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { store as storeBulkInvitation } from '@/actions/App/Http/Controllers/BulkInvitationController';
import { index as searchInviteCandidates } from '@/actions/App/Http/Controllers/TeamInvitationCandidateController';
import type {
    BulkInviteResult,
    InviteAssignmentMode,
    InviteCandidate,
    InviteMeta,
    RoleOption,
    SelectedInviteDraft,
} from '@/components/team/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
    FieldTitle,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    NativeSelect,
    NativeSelectOption,
} from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { requestJson } from '@/lib/http';
import { cn } from '@/lib/utils';

type BulkInviteDrawerProps = {
    open: boolean;
    roleOptions: RoleOption[];
    defaultInviteRoleId: string | null;
    inviteMeta: InviteMeta;
    onOpenChange: (open: boolean) => void;
    onInvitationsUpdated: () => void;
};

type InviteCandidateResponse = {
    data: InviteCandidate[];
    meta: {
        count: number;
        max_results: number;
        min_query_length: number;
        query: string;
    };
};

type RequestErrorPayload = {
    message?: string;
    errors?: Record<string, string[]>;
};

const candidateBadgeStyles: Record<
    InviteCandidate['state'],
    { label: string; variant: 'default' | 'secondary' | 'outline' | 'destructive' }
> = {
    selectable: { label: 'Ready', variant: 'secondary' },
    pending_invite: { label: 'Pending invite', variant: 'outline' },
    already_on_team: { label: 'Already on team', variant: 'destructive' },
    missing_email: { label: 'Missing email', variant: 'outline' },
};

function createDraftFromCandidate(
    candidate: InviteCandidate,
    defaultRoleId: string | null,
): SelectedInviteDraft | null {
    if (!candidate.email) {
        return null;
    }

    return {
        key: `member:${candidate.member_id}`,
        member_id: candidate.member_id,
        name: candidate.name,
        email: candidate.email,
        identifier: candidate.identifier,
        source: 'member',
        role_id: defaultRoleId,
        note: null,
    };
}

function createDraftFromEmail(
    email: string,
    defaultRoleId: string | null,
): SelectedInviteDraft {
    return {
        key: `manual:${email}`,
        member_id: null,
        name: email,
        email,
        identifier: null,
        source: 'manual',
        role_id: defaultRoleId,
        note: null,
    };
}

function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

function parseEmails(input: string): string[] {
    const matches = input.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi);

    if (!matches) {
        return [];
    }

    return Array.from(new Set(matches.map((email) => normalizeEmail(email))));
}

function buildSummaryMessage(result: BulkInviteResult): string {
    const parts = [];

    if (result.created > 0) {
        parts.push(`${result.created} sent`);
    }

    if (result.refreshed > 0) {
        parts.push(`${result.refreshed} refreshed`);
    }

    if (result.skipped > 0) {
        parts.push(`${result.skipped} skipped`);
    }

    if (result.invalid > 0) {
        parts.push(`${result.invalid} invalid`);
    }

    return parts.length > 0 ? parts.join(' • ') : 'No invitations were processed.';
}

export function BulkInviteDrawer({
    open,
    roleOptions,
    defaultInviteRoleId,
    inviteMeta,
    onOpenChange,
    onInvitationsUpdated,
}: BulkInviteDrawerProps) {
    const [assignmentMode, setAssignmentMode] =
        useState<InviteAssignmentMode>('shared');
    const [sharedRoleId, setSharedRoleId] = useState(defaultInviteRoleId ?? '');
    const [sharedNote, setSharedNote] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [pasteValue, setPasteValue] = useState('');
    const [searchResults, setSearchResults] = useState<InviteCandidate[]>([]);
    const [selectedInvites, setSelectedInvites] = useState<SelectedInviteDraft[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
    const [resultSummary, setResultSummary] = useState<BulkInviteResult | null>(null);

    const deferredSearchQuery = useDeferredValue(searchQuery.trim());
    const selectedEmailSet = useMemo(
        () => new Set(selectedInvites.map((invite) => normalizeEmail(invite.email))),
        [selectedInvites],
    );
    const requiresPerUserRoles =
        assignmentMode === 'per_user' &&
        selectedInvites.some((invite) => !invite.role_id);

    const resetState = () => {
        setAssignmentMode('shared');
        setSharedRoleId(defaultInviteRoleId ?? '');
        setSharedNote('');
        setSearchQuery('');
        setPasteValue('');
        setSearchResults([]);
        setSelectedInvites([]);
        setIsSearching(false);
        setIsSubmitting(false);
        setSearchError(null);
        setSubmitError(null);
        setFieldErrors({});
        setResultSummary(null);
    };

    useEffect(() => {
        if (!open) {
            return;
        }

        if (deferredSearchQuery.length < inviteMeta.min_query_length) {
            return;
        }

        const controller = new AbortController();
        const searchUrl = new URL(
            searchInviteCandidates.url(),
            window.location.origin,
        );

        searchUrl.searchParams.set('query', deferredSearchQuery);
        searchUrl.searchParams.set('limit', `${inviteMeta.max_results}`);

        requestJson<InviteCandidateResponse>(searchUrl.toString(), {
            method: 'GET',
            signal: controller.signal,
        })
            .then((response) => {
                startTransition(() => {
                    setSearchResults(response.data);
                });
            })
            .catch((error: RequestErrorPayload) => {
                if (controller.signal.aborted) {
                    return;
                }

                setSearchError(
                    error.message ?? 'Could not search members right now.',
                );
                setSearchResults([]);
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsSearching(false);
                }
            });

        return () => {
            controller.abort();
        };
    }, [deferredSearchQuery, inviteMeta.max_results, inviteMeta.min_query_length, open]);

    const handleDrawerOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            resetState();
        }

        onOpenChange(nextOpen);
    };

    const addDraft = (draft: SelectedInviteDraft) => {
        const normalizedEmail = normalizeEmail(draft.email);

        if (selectedEmailSet.has(normalizedEmail)) {
            return false;
        }

        setSelectedInvites((current) => [...current, draft]);

        return true;
    };

    const handleCandidateSelect = (candidate: InviteCandidate) => {
        if (!candidate.email) {
            return;
        }

        if (!['selectable', 'pending_invite'].includes(candidate.state)) {
            return;
        }

        const draft = createDraftFromCandidate(
            candidate,
            assignmentMode === 'shared' ? (sharedRoleId || null) : null,
        );

        if (!draft) {
            return;
        }

        if (addDraft(draft)) {
            setSearchQuery('');
            setSearchResults([]);
            setResultSummary(null);
        }
    };

    const addPastedEmails = () => {
        const emails = parseEmails(pasteValue);

        if (emails.length === 0) {
            setSubmitError('Paste at least one valid email address.');

            return;
        }

        let addedCount = 0;

        emails.forEach((email) => {
            const draft = createDraftFromEmail(
                email,
                assignmentMode === 'shared' ? (sharedRoleId || null) : null,
            );

            if (addDraft(draft)) {
                addedCount += 1;
            }
        });

        setPasteValue('');
        setSubmitError(null);
        setResultSummary(null);

        if (addedCount === 0) {
            setSubmitError('Those emails are already in the batch.');
        }
    };

    const handleSharedRoleChange = (nextRoleId: string) => {
        setSharedRoleId(nextRoleId);

        if (assignmentMode === 'shared') {
            setSelectedInvites((current) =>
                current.map((invite) => ({
                    ...invite,
                    role_id: nextRoleId || null,
                })),
            );
        }
    };

    const handleAssignmentModeChange = (nextValue: string) => {
        const nextMode =
            nextValue === 'per_user' ? 'per_user' : 'shared';

        setAssignmentMode(nextMode);
        setResultSummary(null);

        if (nextMode === 'shared') {
            setSelectedInvites((current) =>
                current.map((invite) => ({
                    ...invite,
                    role_id: sharedRoleId || null,
                })),
            );
        }
    };

    const removeInvite = (key: string) => {
        setSelectedInvites((current) =>
            current.filter((invite) => invite.key !== key),
        );
        setResultSummary(null);
    };

    const submitBatch = async () => {
        setIsSubmitting(true);
        setSubmitError(null);
        setFieldErrors({});
        setResultSummary(null);

        try {
            const payload = {
                assignment_mode: assignmentMode,
                default_role_id:
                    assignmentMode === 'shared' ? sharedRoleId || null : null,
                note: sharedNote.trim() || null,
                invites: selectedInvites.map((invite) => ({
                    member_id: invite.member_id,
                    email: normalizeEmail(invite.email),
                    role_id:
                        assignmentMode === 'per_user'
                            ? invite.role_id || null
                            : undefined,
                    note: invite.note,
                })),
            };

            const result = await requestJson<BulkInviteResult>(
                storeBulkInvitation.url(),
                {
                    method: 'POST',
                    body: JSON.stringify(payload),
                },
            );

            const successfulEmails = new Set(
                result.results
                    .filter((entry) =>
                        ['created', 'refreshed'].includes(entry.outcome),
                    )
                    .map((entry) => normalizeEmail(entry.email)),
            );

            const allSuccessful =
                result.results.length > 0 &&
                result.results.every((entry) =>
                    ['created', 'refreshed'].includes(entry.outcome),
                );

            if (successfulEmails.size > 0) {
                onInvitationsUpdated();
            }

            if (allSuccessful) {
                resetState();
                onOpenChange(false);

                return;
            }

            setSelectedInvites((current) =>
                current.filter(
                    (invite) => !successfulEmails.has(normalizeEmail(invite.email)),
                ),
            );
            setResultSummary(result);
        } catch (error) {
            const payload = error as RequestErrorPayload;

            setFieldErrors(payload.errors ?? {});
            setSubmitError(
                payload.message ?? 'Could not send this batch right now.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={handleDrawerOpenChange}
        >
            <DialogContent
                showCloseButton={false}
                className="top-0 right-0 left-auto h-screen w-full max-w-3xl translate-x-0 translate-y-0 gap-0 rounded-none border-l p-0 sm:max-w-3xl data-open:zoom-in-100 data-closed:zoom-out-100"
            >
                <DialogHeader className="border-b border-border/60 px-5 py-5 text-left">
                    <DialogTitle className="flex items-center gap-2 text-lg">
                        <HugeiconsIcon
                            icon={MailAdd01Icon}
                            className="size-5 text-primary"
                            aria-hidden
                        />
                        Bulk invite team members
                    </DialogTitle>
                    <DialogDescription className="max-w-[60ch]">
                        Search church members, paste extra emails, assign roles in
                        one pass, and send the whole batch without scrolling through
                        long lists.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
                    <section className="rounded-3xl border border-border/60 bg-background/80 p-4">
                        <FieldGroup className="gap-4">
                            <FieldSet>
                                <FieldTitle>Role assignment</FieldTitle>
                                <FieldDescription>
                                    Use one shared role for the whole batch, or
                                    switch to per-person assignment for exceptions.
                                </FieldDescription>
                                <div
                                    role="radiogroup"
                                    aria-label="Role assignment mode"
                                    className="grid gap-3 md:grid-cols-2"
                                >
                                    <button
                                        type="button"
                                        role="radio"
                                        aria-checked={assignmentMode === 'shared'}
                                        onClick={() =>
                                            handleAssignmentModeChange('shared')
                                        }
                                        className={cn(
                                            'rounded-2xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                            assignmentMode === 'shared'
                                                ? 'border-primary bg-primary/5'
                                                : 'border-border/70 bg-background hover:bg-accent/30',
                                        )}
                                    >
                                        <div className="flex items-start gap-3">
                                            <span
                                                aria-hidden
                                                className={cn(
                                                    'mt-0.5 flex size-4 shrink-0 rounded-full border',
                                                    assignmentMode === 'shared'
                                                        ? 'border-primary bg-primary shadow-[inset_0_0_0_4px_var(--color-background)]'
                                                        : 'border-input bg-background',
                                                )}
                                            />
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-foreground">
                                                    One role for everyone
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Best for onboarding a ministry
                                                    team quickly.
                                                </p>
                                            </div>
                                        </div>
                                    </button>

                                    <button
                                        type="button"
                                        role="radio"
                                        aria-checked={assignmentMode === 'per_user'}
                                        onClick={() =>
                                            handleAssignmentModeChange('per_user')
                                        }
                                        className={cn(
                                            'rounded-2xl border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                            assignmentMode === 'per_user'
                                                ? 'border-primary bg-primary/5'
                                                : 'border-border/70 bg-background hover:bg-accent/30',
                                        )}
                                    >
                                        <div className="flex items-start gap-3">
                                            <span
                                                aria-hidden
                                                className={cn(
                                                    'mt-0.5 flex size-4 shrink-0 rounded-full border',
                                                    assignmentMode === 'per_user'
                                                        ? 'border-primary bg-primary shadow-[inset_0_0_0_4px_var(--color-background)]'
                                                        : 'border-input bg-background',
                                                )}
                                            />
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-foreground">
                                                    Assign individually
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Useful when different people
                                                    need different access levels.
                                                </p>
                                            </div>
                                        </div>
                                    </button>
                                </div>
                            </FieldSet>

                            <Field>
                                <FieldLabel htmlFor="bulk_invite_shared_role">
                                    Shared role
                                </FieldLabel>
                                <FieldContent>
                                    <NativeSelect
                                        id="bulk_invite_shared_role"
                                        value={sharedRoleId}
                                        onChange={(event) =>
                                            handleSharedRoleChange(
                                                event.target.value,
                                            )
                                        }
                                        className="w-full"
                                        disabled={isSubmitting}
                                    >
                                        <NativeSelectOption value="">
                                            Use default invite role
                                        </NativeSelectOption>
                                        {roleOptions.map((role) => (
                                            <NativeSelectOption
                                                key={role.id}
                                                value={role.id}
                                            >
                                                {role.name}
                                            </NativeSelectOption>
                                        ))}
                                    </NativeSelect>
                                    <FieldDescription>
                                        This applies automatically while shared
                                        mode is active.
                                    </FieldDescription>
                                    <FieldError
                                        errors={[
                                            {
                                                message:
                                                    fieldErrors.default_role_id?.[0],
                                            },
                                        ]}
                                    />
                                </FieldContent>
                            </Field>
                        </FieldGroup>
                    </section>

                    <section className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                        <div className="rounded-3xl border border-border/60 bg-background/80 p-4">
                            <FieldGroup>
                                <Field>
                                    <FieldLabel htmlFor="bulk_invite_search">
                                        Search members
                                    </FieldLabel>
                                    <FieldContent>
                                        <div className="relative">
                                            <HugeiconsIcon
                                                icon={Search01Icon}
                                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                                aria-hidden
                                            />
                                            <Input
                                                id="bulk_invite_search"
                                                value={searchQuery}
                                                onChange={(event) => {
                                                    const nextValue =
                                                        event.target.value;

                                                    setSearchQuery(nextValue);

                                                    if (
                                                        nextValue.trim()
                                                            .length <
                                                        inviteMeta.min_query_length
                                                    ) {
                                                        setSearchResults([]);
                                                        setSearchError(null);
                                                        setIsSearching(false);
                                                    } else {
                                                        setIsSearching(true);
                                                        setSearchError(null);
                                                    }
                                                }}
                                                className="pl-9"
                                                placeholder="Search by name, email, or member number"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                        <FieldDescription>
                                            Start typing at least{' '}
                                            {inviteMeta.min_query_length} characters.
                                            Search stays fast even for large church
                                            rosters.
                                        </FieldDescription>
                                    </FieldContent>
                                </Field>

                                <div className="rounded-2xl border border-dashed border-border/70 bg-muted/20">
                                    {deferredSearchQuery.length <
                                    inviteMeta.min_query_length ? (
                                        <div className="px-4 py-5 text-sm text-muted-foreground">
                                            Search results will appear here.
                                        </div>
                                    ) : isSearching ? (
                                        <div className="px-4 py-5 text-sm text-muted-foreground">
                                            Searching members...
                                        </div>
                                    ) : searchError ? (
                                        <div className="px-4 py-5 text-sm text-destructive">
                                            {searchError}
                                        </div>
                                    ) : searchResults.length === 0 ? (
                                        <div className="px-4 py-5 text-sm text-muted-foreground">
                                            No matching members found.
                                        </div>
                                    ) : (
                                        <div className="max-h-96 divide-y divide-border/50 overflow-y-auto">
                                            {searchResults.map((candidate) => {
                                                const badge =
                                                    candidateBadgeStyles[
                                                        candidate.state
                                                    ];
                                                const canAdd = [
                                                    'selectable',
                                                    'pending_invite',
                                                ].includes(candidate.state);
                                                const alreadySelected =
                                                    candidate.email !== null &&
                                                    selectedEmailSet.has(
                                                        normalizeEmail(
                                                            candidate.email,
                                                        ),
                                                    );

                                                return (
                                                    <button
                                                        key={candidate.id}
                                                        type="button"
                                                        className={cn(
                                                            'flex w-full items-start justify-between gap-4 px-4 py-3 text-left transition-colors',
                                                            canAdd &&
                                                                !alreadySelected &&
                                                                'hover:bg-accent/40',
                                                            (!canAdd ||
                                                                alreadySelected) &&
                                                                'cursor-default opacity-80',
                                                        )}
                                                        onClick={() =>
                                                            handleCandidateSelect(
                                                                candidate,
                                                            )
                                                        }
                                                        disabled={
                                                            !canAdd ||
                                                            alreadySelected ||
                                                            isSubmitting
                                                        }
                                                    >
                                                        <div className="min-w-0 space-y-1">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <p className="truncate text-sm font-medium text-foreground">
                                                                    {
                                                                        candidate.name
                                                                    }
                                                                </p>
                                                                <Badge
                                                                    variant={
                                                                        badge.variant
                                                                    }
                                                                >
                                                                    {
                                                                        alreadySelected
                                                                            ? 'Added'
                                                                            : badge.label
                                                                    }
                                                                </Badge>
                                                            </div>
                                                            <p className="truncate text-sm text-muted-foreground">
                                                                {candidate.email ??
                                                                    'No email address'}
                                                            </p>
                                                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                                {candidate.identifier && (
                                                                    <span>
                                                                        {
                                                                            candidate.identifier
                                                                        }
                                                                    </span>
                                                                )}
                                                                {candidate.state_reason && (
                                                                    <span>
                                                                        {
                                                                            candidate.state_reason
                                                                        }
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {canAdd &&
                                                            !alreadySelected && (
                                                                <HugeiconsIcon
                                                                    icon={
                                                                        Add01Icon
                                                                    }
                                                                    className="mt-0.5 size-4 text-muted-foreground"
                                                                    aria-hidden
                                                                />
                                                            )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </FieldGroup>
                        </div>

                        <div className="rounded-3xl border border-border/60 bg-background/80 p-4">
                            <FieldGroup>
                                <Field>
                                    <FieldLabel htmlFor="bulk_invite_paste">
                                        Paste external emails
                                    </FieldLabel>
                                    <FieldContent>
                                        <Textarea
                                            id="bulk_invite_paste"
                                            value={pasteValue}
                                            onChange={(event) =>
                                                setPasteValue(event.target.value)
                                            }
                                            rows={6}
                                            placeholder="one@example.com&#10;two@example.com&#10;team@example.com"
                                            disabled={isSubmitting}
                                        />
                                        <FieldDescription>
                                            Paste one address per line or drop a
                                            comma-separated list.
                                        </FieldDescription>
                                    </FieldContent>
                                </Field>

                                <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-muted/20 px-3 py-3">
                                    <p className="text-sm text-muted-foreground">
                                        {selectedInvites.length} selected for this
                                        batch
                                    </p>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        className="gap-2"
                                        onClick={addPastedEmails}
                                        disabled={isSubmitting}
                                    >
                                        <HugeiconsIcon
                                            icon={Add01Icon}
                                            className="size-4"
                                            aria-hidden
                                        />
                                        Add emails
                                    </Button>
                                </div>
                            </FieldGroup>
                        </div>
                    </section>

                    <section className="rounded-3xl border border-border/60 bg-background/80 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="text-sm font-semibold tracking-tight text-foreground">
                                    Selected invitees
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Review the batch, remove duplicates, and adjust
                                    roles before sending.
                                </p>
                            </div>
                            {selectedInvites.length > 0 && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="gap-2"
                                    onClick={() => {
                                        setSelectedInvites([]);
                                        setResultSummary(null);
                                    }}
                                    disabled={isSubmitting}
                                >
                                    <HugeiconsIcon
                                        icon={Cancel01Icon}
                                        className="size-4"
                                        aria-hidden
                                    />
                                    Clear batch
                                </Button>
                            )}
                        </div>

                        <div className="mt-4 space-y-3">
                            {selectedInvites.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-border/70 px-4 py-6 text-sm text-muted-foreground">
                                    Search for members or paste emails to start a
                                    batch.
                                </div>
                            ) : (
                                selectedInvites.map((invite) => (
                                    <article
                                        key={invite.key}
                                        className="rounded-2xl border border-border/70 bg-background px-4 py-3"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0 space-y-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <p className="truncate text-sm font-medium text-foreground">
                                                        {invite.name}
                                                    </p>
                                                    <Badge
                                                        variant={
                                                            invite.source ===
                                                            'manual'
                                                                ? 'outline'
                                                                : 'secondary'
                                                        }
                                                    >
                                                        {invite.source ===
                                                        'manual'
                                                            ? 'External email'
                                                            : 'Member'}
                                                    </Badge>
                                                </div>
                                                <p className="truncate text-sm text-muted-foreground">
                                                    {invite.email}
                                                </p>
                                                {invite.identifier && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {invite.identifier}
                                                    </p>
                                                )}
                                            </div>

                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                className="gap-2"
                                                onClick={() =>
                                                    removeInvite(invite.key)
                                                }
                                                disabled={isSubmitting}
                                            >
                                                <HugeiconsIcon
                                                    icon={Cancel01Icon}
                                                    className="size-4"
                                                    aria-hidden
                                                />
                                                Remove
                                            </Button>
                                        </div>

                                        {assignmentMode === 'per_user' && (
                                            <div className="mt-3">
                                                <NativeSelect
                                                    value={invite.role_id ?? ''}
                                                    onChange={(event) =>
                                                        setSelectedInvites(
                                                            (current) =>
                                                                current.map(
                                                                    (
                                                                        currentInvite,
                                                                    ) =>
                                                                        currentInvite.key ===
                                                                        invite.key
                                                                            ? {
                                                                                  ...currentInvite,
                                                                                  role_id:
                                                                                      event
                                                                                          .target
                                                                                          .value ||
                                                                                      null,
                                                                              }
                                                                            : currentInvite,
                                                                ),
                                                        )
                                                    }
                                                    className="w-full md:w-64"
                                                    disabled={isSubmitting}
                                                >
                                                    <NativeSelectOption value="">
                                                        Select a role
                                                    </NativeSelectOption>
                                                    {roleOptions.map((role) => (
                                                        <NativeSelectOption
                                                            key={role.id}
                                                            value={role.id}
                                                        >
                                                            {role.name}
                                                        </NativeSelectOption>
                                                    ))}
                                                </NativeSelect>
                                            </div>
                                        )}
                                    </article>
                                ))
                            )}
                        </div>
                    </section>

                    <section className="rounded-3xl border border-border/60 bg-background/80 p-4">
                        <Field>
                            <FieldLabel htmlFor="bulk_invite_note">
                                Shared note
                            </FieldLabel>
                            <FieldContent>
                                <Textarea
                                    id="bulk_invite_note"
                                    value={sharedNote}
                                    onChange={(event) =>
                                        setSharedNote(event.target.value)
                                    }
                                    rows={4}
                                    maxLength={500}
                                    placeholder="Add context for the invite email."
                                    disabled={isSubmitting}
                                />
                                <FieldDescription>
                                    This note is included with each invitation in
                                    the current batch.
                                </FieldDescription>
                                <FieldError
                                    errors={[
                                        { message: fieldErrors.note?.[0] },
                                    ]}
                                />
                            </FieldContent>
                        </Field>
                    </section>

                    {(submitError || resultSummary) && (
                        <section className="rounded-3xl border border-border/60 bg-background/80 p-4">
                            {submitError && (
                                <p className="text-sm text-destructive">
                                    {submitError}
                                </p>
                            )}

                            {resultSummary && (
                                <div className="space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-sm font-semibold tracking-tight text-foreground">
                                                Batch result
                                            </h3>
                                            <p className="text-sm text-muted-foreground">
                                                {buildSummaryMessage(
                                                    resultSummary,
                                                )}
                                            </p>
                                        </div>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="gap-2"
                                            onClick={() => setResultSummary(null)}
                                        >
                                            <HugeiconsIcon
                                                icon={
                                                    ArrowReloadHorizontalIcon
                                                }
                                                className="size-4"
                                                aria-hidden
                                            />
                                            Clear result
                                        </Button>
                                    </div>

                                    <div className="space-y-2">
                                        {resultSummary.results
                                            .slice(0, 6)
                                            .map((item, index) => (
                                                <div
                                                    key={`${item.email}-${index}`}
                                                    className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-border/60 px-3 py-2"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-medium text-foreground">
                                                            {item.email}
                                                        </p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {item.message}
                                                        </p>
                                                    </div>
                                                    <Badge
                                                        variant={
                                                            item.outcome ===
                                                                'created' ||
                                                            item.outcome ===
                                                                'refreshed'
                                                                ? 'secondary'
                                                                : 'outline'
                                                        }
                                                    >
                                                        {item.outcome.replaceAll(
                                                            '_',
                                                            ' ',
                                                        )}
                                                    </Badge>
                                                </div>
                                            ))}
                                    </div>
                                </div>
                            )}
                        </section>
                    )}
                </div>

                <DialogFooter className="mt-0 rounded-none border-t border-border/60 bg-background/95 px-5 py-4 sm:flex-col sm:justify-start">
                    <FieldError
                        errors={[
                            { message: fieldErrors.invites?.[0] },
                            {
                                message: requiresPerUserRoles
                                    ? 'Choose a role for every selected person before sending.'
                                    : undefined,
                            },
                        ]}
                    />
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-muted-foreground">
                            {selectedInvites.length} invite
                            {selectedInvites.length === 1 ? '' : 's'} ready
                        </p>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => handleDrawerOpenChange(false)}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                className="gap-2"
                                disabled={
                                    isSubmitting ||
                                    selectedInvites.length === 0 ||
                                    requiresPerUserRoles
                                }
                                onClick={submitBatch}
                            >
                                <HugeiconsIcon
                                    icon={MailAdd01Icon}
                                    className="size-4"
                                    aria-hidden
                                />
                                {isSubmitting
                                    ? 'Sending batch...'
                                    : `Send ${selectedInvites.length} invite${
                                          selectedInvites.length === 1
                                              ? ''
                                              : 's'
                                      }`}
                            </Button>
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

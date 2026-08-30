import { useForm, router } from '@inertiajs/react';
import {
    convert,
    logInteraction,
    updateStage,
} from '@/actions/App/Http/Controllers/VisitorPipelineController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldContent,
    FieldError,
    FieldLabel,
} from '@/components/ui/field';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import type { PipelineMemberCard, PipelineStage } from '@/types/visitors';
import { PIPELINE_STAGE_LABELS } from '@/types/visitors';

const NEXT_STAGE: Partial<Record<PipelineStage, PipelineStage>> = {
    outreach_contact: 'invited',
    invited: 'first_timer',
    first_timer: 'returning_visitor',
    returning_visitor: 'regular_visitor',
    regular_visitor: 'prospect',
};

const ADVANCE_LABELS: Partial<Record<PipelineStage, string>> = {
    outreach_contact: 'We Invited Them to Church',
    invited: 'They Came to Church!',
    first_timer: 'They Came Back Again',
    returning_visitor: 'Coming Regularly Now',
    regular_visitor: 'Interested in Joining',
};

const INTERACTION_TYPES = [
    { value: 'phone_call', label: 'Phone Call' },
    { value: 'text_message', label: 'Text Message' },
    { value: 'in_person', label: 'In Person' },
    { value: 'home_visit', label: 'Home Visit' },
    { value: 'email', label: 'Email' },
    { value: 'other', label: 'Other' },
] as const;

interface Props {
    contact: PipelineMemberCard | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ContactSheet({ contact, open, onOpenChange }: Props) {
    const form = useForm({ type: '', notes: '' });

    const close = () => {
        form.reset();
        onOpenChange(false);
    };

    const nextStage = contact ? NEXT_STAGE[contact.pipeline_stage] : undefined;
    const advanceLabel = contact
        ? ADVANCE_LABELS[contact.pipeline_stage]
        : undefined;
    const firstName = contact?.display_name.split(' ')[0] ?? '';

    const handleAdvanceStage = () => {
        if (!contact || !nextStage) return;
        close();
        router.patch(
            updateStage.url(contact.id),
            { pipeline_stage: nextStage },
            { preserveScroll: true, only: ['members', 'stats'] },
        );
    };

    const handleConvert = () => {
        if (!contact) return;
        router.post(convert.url(contact.id), { membership_type: 'full' });
    };

    const handleLogInteraction = () => {
        if (!contact) return;
        form.post(logInteraction.url(contact.id), {
            preserveScroll: true,
            only: ['members', 'stats'],
            onSuccess: close,
        });
    };

    return (
        <Sheet open={open} onOpenChange={(o) => { if (!o) close(); }}>
            <SheetContent side="right" className="flex w-full flex-col overflow-y-auto sm:max-w-md">
                {contact && (
                    <>
                        <SheetHeader className="pb-0">
                            <div className="flex items-center gap-3">
                                <img
                                    src={contact.photo}
                                    alt={contact.display_name}
                                    className="size-12 shrink-0 rounded-full object-cover"
                                />
                                <div className="min-w-0">
                                    <SheetTitle className="truncate">
                                        {contact.display_name}
                                    </SheetTitle>
                                    <Badge
                                        variant="secondary"
                                        className="mt-1 text-xs"
                                    >
                                        {
                                            PIPELINE_STAGE_LABELS[
                                                contact.pipeline_stage
                                            ]
                                        }
                                    </Badge>
                                </div>
                            </div>
                            {contact.phone && (
                                <SheetDescription className="mt-1">
                                    {contact.phone}
                                </SheetDescription>
                            )}
                        </SheetHeader>

                        <div className="flex flex-col gap-4 px-4 pb-6 pt-2">
                            {/* Stage Advancement */}
                            {(nextStage ||
                                contact.pipeline_stage === 'prospect') && (
                                <div className="rounded-xl border bg-card p-4">
                                    <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                        Move Forward
                                    </p>
                                    <p className="mb-4 text-sm text-muted-foreground">
                                        {contact.pipeline_stage === 'prospect'
                                            ? `${firstName} is ready to become a member.`
                                            : `Tap below when this happens with ${firstName}.`}
                                    </p>
                                    <Button
                                        className="w-full"
                                        size="lg"
                                        onClick={
                                            contact.pipeline_stage ===
                                            'prospect'
                                                ? handleConvert
                                                : handleAdvanceStage
                                        }
                                    >
                                        {contact.pipeline_stage === 'prospect'
                                            ? 'Convert to Member'
                                            : advanceLabel}
                                    </Button>
                                </div>
                            )}

                            {/* Log Interaction */}
                            <div className="rounded-xl border bg-card p-4">
                                <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                                    Log a Contact
                                </p>
                                <p className="mb-4 text-sm text-muted-foreground">
                                    How did you reach out to {firstName}?
                                </p>

                                <div className="mb-4 flex flex-wrap gap-2">
                                    {INTERACTION_TYPES.map(
                                        ({ value, label }) => (
                                            <button
                                                key={value}
                                                type="button"
                                                onClick={() =>
                                                    form.setData('type', value)
                                                }
                                                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                                                    form.data.type === value
                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                        : 'border-border bg-background text-foreground hover:bg-muted'
                                                }`}
                                            >
                                                {label}
                                            </button>
                                        ),
                                    )}
                                </div>

                                <Field>
                                    <FieldLabel htmlFor="interaction_notes">
                                        Notes{' '}
                                        <span className="font-normal text-muted-foreground">
                                            (optional)
                                        </span>
                                    </FieldLabel>
                                    <FieldContent>
                                        <Textarea
                                            id="interaction_notes"
                                            placeholder="How did it go? What did you discuss?"
                                            rows={3}
                                            value={form.data.notes}
                                            onChange={(e) =>
                                                form.setData(
                                                    'notes',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                        <FieldError
                                            errors={[
                                                {
                                                    message: form.errors.type,
                                                },
                                            ]}
                                        />
                                    </FieldContent>
                                </Field>

                                <Button
                                    type="button"
                                    className="mt-4 w-full"
                                    variant="outline"
                                    disabled={
                                        form.processing ||
                                        form.data.type === ''
                                    }
                                    onClick={handleLogInteraction}
                                >
                                    {form.processing
                                        ? 'Saving…'
                                        : 'Log This Contact'}
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}

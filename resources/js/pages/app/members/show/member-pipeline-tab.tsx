import { router } from '@inertiajs/react';
import { updateStage } from '@/actions/App/Http/Controllers/VisitorPipelineController';
import { formatDistanceToNow } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import type {
    MemberDetails,
    MemberFollowUpRow,
    MemberPipelineInfo,
} from '@/pages/app/members/sub-types';
import { PIPELINE_STAGE_LABELS } from '@/types/visitors';

const PRIORITY_DOT: Record<string, string> = {
    urgent: 'bg-red-500',
    high: 'bg-orange-500',
    normal: 'bg-blue-500',
    low: 'bg-gray-400',
};

const STATUS_BADGE: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300',
    in_progress: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    completed: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
    cancelled: 'bg-gray-100 text-gray-600',
    no_response: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
};

interface Props {
    member: MemberDetails;
    pipeline: MemberPipelineInfo;
    followUps: MemberFollowUpRow[] | undefined;
    canManage: boolean;
}

export function MemberPipelineTab({ member, pipeline, followUps, canManage }: Props) {
    const firstVisitAgo = pipeline.first_visit_at
        ? formatDistanceToNow(new Date(pipeline.first_visit_at), { addSuffix: true })
        : null;

    const lastFollowUpAgo = pipeline.last_follow_up_at
        ? formatDistanceToNow(new Date(pipeline.last_follow_up_at), { addSuffix: true })
        : null;

    const handleAdvanceToSuggestion = () => {
        if (!pipeline.stage_suggestion) {
            return;
        }

        router.patch(
            updateStage.url(member.id),
            { pipeline_stage: pipeline.stage_suggestion },
            { preserveScroll: true, only: ['pipeline'] },
        );
    };

    return (
        <div className="flex flex-col gap-8 py-6">
            {/* Stage & journey info */}
            <section className="flex flex-col gap-4">
                <h3 className="text-sm font-semibold text-foreground">
                    Journey
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                    <InfoRow label="Current stage" value={pipeline.stage_label} />
                    <InfoRow
                        label="Visit count"
                        value={`${pipeline.visit_count} visit${pipeline.visit_count !== 1 ? 's' : ''}`}
                    />
                    {firstVisitAgo && (
                        <InfoRow
                            label="First visit"
                            value={firstVisitAgo}
                        />
                    )}
                    {lastFollowUpAgo && (
                        <InfoRow label="Last contact" value={lastFollowUpAgo} />
                    )}
                    {pipeline.referral_source_label && (
                        <InfoRow
                            label="How they found us"
                            value={pipeline.referral_source_label}
                        />
                    )}
                    {pipeline.referral_source_detail && (
                        <InfoRow
                            label="Referral detail"
                            value={pipeline.referral_source_detail}
                        />
                    )}
                </div>

                {/* Stage suggestion */}
                {canManage && pipeline.stage_suggestion && (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-900 dark:bg-blue-950/40">
                        <p className="text-sm text-blue-800 dark:text-blue-200">
                            Ready to advance to{' '}
                            <strong>
                                {PIPELINE_STAGE_LABELS[pipeline.stage_suggestion]}
                            </strong>
                        </p>
                        <button
                            className="shrink-0 text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400"
                            onClick={handleAdvanceToSuggestion}
                        >
                            Confirm
                        </button>
                    </div>
                )}
            </section>

            {/* Follow-up history */}
            <section className="flex flex-col gap-4">
                <h3 className="text-sm font-semibold text-foreground">
                    Follow-up history
                </h3>

                {followUps === undefined ? (
                    <div className="flex flex-col gap-2">
                        {[0, 1].map((i) => (
                            <div
                                key={i}
                                className="flex items-start gap-3 rounded-lg border border-border p-3"
                            >
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-3 w-40" />
                                    <Skeleton className="h-2.5 w-24" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : followUps.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No follow-ups recorded yet.
                    </p>
                ) : (
                    <div className="flex flex-col gap-2">
                        {followUps.map((f) => (
                            <div
                                key={f.id}
                                className="flex items-start gap-3 rounded-lg border border-border bg-card p-3"
                            >
                                <span
                                    className={`mt-1.5 size-2 shrink-0 rounded-full ${PRIORITY_DOT[f.priority] ?? 'bg-gray-400'}`}
                                />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="text-sm font-medium text-foreground">
                                            {f.type_label}
                                        </span>
                                        {f.subject && (
                                            <span className="text-xs text-muted-foreground">
                                                · {f.subject}
                                            </span>
                                        )}
                                        <span
                                            className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-medium ${STATUS_BADGE[f.status] ?? ''}`}
                                        >
                                            {f.status_label}
                                        </span>
                                    </div>
                                    {f.assigned_to && (
                                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                                            Assigned to {f.assigned_to.name}
                                        </p>
                                    )}
                                    {f.outcome_notes && (
                                        <p className="mt-1 text-xs text-muted-foreground italic">
                                            {f.outcome_notes}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-0.5">
            <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {label}
            </span>
            <span className="text-sm text-foreground">{value}</span>
        </div>
    );
}

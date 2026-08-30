import { PhoneCall, UserCheck01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, router } from '@inertiajs/react';
import { formatDistanceToNow } from 'date-fns';
import { show } from '@/actions/App/Http/Controllers/MemberController';
import { convert } from '@/actions/App/Http/Controllers/VisitorPipelineController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { PipelineMemberCard, PipelineStage } from '@/types/visitors';
import { PIPELINE_STAGE_LABELS } from '@/types/visitors';

interface Props {
    card: PipelineMemberCard;
    canManage: boolean;
    onAdvanceStage: (id: string, stage: PipelineStage) => void;
    onSelect: (card: PipelineMemberCard) => void;
}

export function PipelineCard({
    card,
    canManage,
    onAdvanceStage,
    onSelect,
}: Props) {
    const firstVisitAgo = card.first_visit_at
        ? formatDistanceToNow(new Date(card.first_visit_at), {
              addSuffix: true,
          })
        : null;

    const lastFollowUpAgo = card.last_follow_up_at
        ? formatDistanceToNow(new Date(card.last_follow_up_at), {
              addSuffix: true,
          })
        : null;

    const handleConvert = (e: React.MouseEvent) => {
        e.stopPropagation();
        router.post(
            convert.url(card.id),
            { membership_type: 'full' },
            { preserveScroll: true },
        );
    };

    return (
        <div
            role="button"
            tabIndex={0}
            onClick={() => onSelect(card)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelect(card); }}
            className="group relative flex cursor-pointer flex-col gap-2.5 rounded-lg border border-border bg-card p-3 shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-primary"
        >
            {/* Overdue indicator */}
            {card.overdue_follow_up && (
                <span className="absolute top-2 right-2 size-2 rounded-full bg-red-500" />
            )}

            {/* Header: avatar + name */}
            <div className="flex items-center gap-2.5">
                <img
                    src={card.photo}
                    alt={card.display_name}
                    className="size-8 shrink-0 rounded-full object-cover"
                />
                <div className="min-w-0">
                    <Link
                        href={show.url(card.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="truncate text-sm font-medium text-foreground hover:underline"
                    >
                        {card.display_name}
                    </Link>
                    {card.phone && (
                        <p className="truncate text-xs text-muted-foreground">
                            {card.phone}
                        </p>
                    )}
                </div>
            </div>

            {/* Stage suggestion banner */}
            {canManage && card.pipeline_stage_suggestion && (
                <div className="flex items-center justify-between gap-1 rounded-md bg-blue-50 px-2 py-1.5 text-xs dark:bg-blue-950">
                    <span className="text-blue-700 dark:text-blue-300">
                        Ready for:{' '}
                        <strong>
                            {
                                PIPELINE_STAGE_LABELS[
                                    card.pipeline_stage_suggestion
                                ]
                            }
                        </strong>
                    </span>
                    <Button
                        size="sm"
                        variant="link"
                        className="h-auto p-0 text-xs text-blue-600"
                        onClick={(e) => {
                            e.stopPropagation();
                            onAdvanceStage(
                                card.id,
                                card.pipeline_stage_suggestion!,
                            );
                        }}
                    >
                        Confirm
                    </Button>
                </div>
            )}

            {/* Meta row */}
            <div className="flex flex-wrap gap-1.5">
                {card.referral_source_label && (
                    <Badge variant="secondary" className="text-[10px]">
                        {card.referral_source_label}
                    </Badge>
                )}
                {card.pending_follow_ups_count > 0 && (
                    <Badge variant="outline" className="gap-1 text-[10px]">
                        <HugeiconsIcon icon={PhoneCall} className="size-2.5" />
                        {card.pending_follow_ups_count} pending
                    </Badge>
                )}
            </div>

            {/* Timestamps */}
            <div className="space-y-0.5 text-[11px] text-muted-foreground">
                {firstVisitAgo && <p>First visit {firstVisitAgo}</p>}
                {lastFollowUpAgo && <p>Last contact {lastFollowUpAgo}</p>}
                {!lastFollowUpAgo && (
                    <p className="text-orange-500">Never contacted</p>
                )}
            </div>

            {/* Convert to member action */}
            {canManage &&
                (card.pipeline_stage === 'prospect' ||
                    card.pipeline_stage === 'regular_visitor') && (
                    <Button
                        size="sm"
                        variant="outline"
                        className="mt-0.5 h-7 gap-1.5 text-xs"
                        onClick={handleConvert}
                    >
                        <HugeiconsIcon
                            icon={UserCheck01Icon}
                            className="size-3"
                        />
                        Convert to member
                    </Button>
                )}
        </div>
    );
}

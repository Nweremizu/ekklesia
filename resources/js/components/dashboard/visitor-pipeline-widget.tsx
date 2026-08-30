import { Link } from '@inertiajs/react';
import { formatDistanceToNow } from 'date-fns';
import { index as pipelineIndex } from '@/actions/App/Http/Controllers/VisitorPipelineController';
import { show } from '@/actions/App/Http/Controllers/MemberController';
import type { VisitorPipelineWidget } from '@/types/visitors';
import { PIPELINE_STAGE_LABELS } from '@/types/visitors';

const FUNNEL_STAGES = [
    'first_timer',
    'returning_visitor',
    'regular_visitor',
    'prospect',
] as const;

const FUNNEL_COLORS: Record<string, string> = {
    first_timer: 'bg-blue-500',
    returning_visitor: 'bg-cyan-500',
    regular_visitor: 'bg-teal-500',
    prospect: 'bg-yellow-500',
};

export function VisitorPipelineWidget({ data }: { data: VisitorPipelineWidget }) {
    const { funnel_stats, needs_follow_up } = data;

    const total = FUNNEL_STAGES.reduce((sum, s) => sum + (funnel_stats[s] ?? 0), 0);

    return (
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card px-4 py-4 shadow-xs">
            <div className="flex items-center justify-between">
                <h2 className="font-heading text-[15px] font-semibold tracking-tight">
                    Visitor Pipeline
                </h2>
                <Link
                    href={pipelineIndex().url}
                    className="text-xs text-muted-foreground hover:text-foreground"
                >
                    View all
                </Link>
            </div>

            {/* Funnel bar */}
            <div className="flex flex-col gap-2">
                {FUNNEL_STAGES.map((stage) => {
                    const count = funnel_stats[stage] ?? 0;
                    const pct = total > 0 ? (count / total) * 100 : 0;
                    return (
                        <div key={stage} className="flex items-center gap-2">
                            <span className="w-28 shrink-0 text-[11px] text-muted-foreground">
                                {PIPELINE_STAGE_LABELS[stage]}
                            </span>
                            <div className="flex-1 overflow-hidden rounded-full bg-muted h-2">
                                <div
                                    className={`h-2 rounded-full transition-all ${FUNNEL_COLORS[stage]}`}
                                    style={{ width: `${pct}%` }}
                                />
                            </div>
                            <span className="w-6 shrink-0 text-right text-[11px] font-medium tabular-nums text-foreground">
                                {count}
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Needs follow-up list */}
            {needs_follow_up.length > 0 && (
                <div className="flex flex-col gap-1 border-t border-border pt-3">
                    <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide mb-1">
                        Needs follow-up
                    </p>
                    {needs_follow_up.map((m) => (
                        <Link
                            key={m.id}
                            href={show.url(m.id)}
                            className="flex items-center gap-2 rounded-md px-1 py-1 hover:bg-muted"
                        >
                            <img
                                src={m.photo}
                                alt={m.display_name}
                                className="size-6 shrink-0 rounded-full object-cover"
                            />
                            <span className="min-w-0 flex-1 truncate text-xs text-foreground">
                                {m.display_name}
                            </span>
                            {m.first_visit_at && (
                                <span className="shrink-0 text-[10px] text-muted-foreground">
                                    {formatDistanceToNow(new Date(m.first_visit_at), {
                                        addSuffix: true,
                                    })}
                                </span>
                            )}
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}

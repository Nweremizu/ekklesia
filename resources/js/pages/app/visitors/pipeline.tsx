import { UserAdd01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { router } from '@inertiajs/react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { updateStage } from '@/actions/App/Http/Controllers/VisitorPipelineController';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type {
    PipelineColumns,
    PipelineColumnDef,
    PipelineMemberCard,
    PipelineStage,
} from '@/types/visitors';
import { AddContactSheet } from './pipeline/add-contact-sheet';
import { ContactSheet } from './pipeline/contact-sheet';
import { PipelineColumn } from './pipeline/pipeline-column';

interface PipelinePageProps {
    stages: PipelineColumnDef[];
    stats: Record<PipelineStage, number>;
    members: PipelineColumns | undefined;
    can: { manage: boolean };
}

const OUTREACH_STAGES: PipelineStage[] = ['outreach_contact', 'invited'];
const VISITOR_STAGES: PipelineStage[] = [
    'first_timer',
    'returning_visitor',
    'regular_visitor',
    'prospect',
];

export default function PipelinePage({
    stages,
    stats,
    members,
    can,
}: PipelinePageProps) {
    const [localMembers, setLocalMembers] = useState<PipelineColumns | undefined>(members);
    const isLoading = localMembers === undefined;
    const [addContactOpen, setAddContactOpen] = useState(false);
    const [selectedContact, setSelectedContact] =
        useState<PipelineMemberCard | null>(null);

    // Sync with server data when deferred prop loads or partial reload completes
    useEffect(() => {
        if (members !== undefined) {
            setLocalMembers(members);
        }
    }, [members]);

    // Compute stats from local members so counts update instantly with optimistic moves
    const localStats = useMemo<Record<PipelineStage, number>>(() => {
        if (!localMembers) { return stats; }
        const result = { ...stats };
        for (const [key, cards] of Object.entries(localMembers) as [PipelineStage, PipelineMemberCard[]][]) {
            result[key] = cards.length;
        }
        return result;
    }, [localMembers, stats]);

    const handleAdvanceStage = (memberId: string, newStage: PipelineStage) => {
        // Optimistic: move the card instantly before the server responds
        setLocalMembers((prev) => {
            if (!prev) { return prev; }

            let movedCard: PipelineMemberCard | undefined;
            const next: PipelineColumns = {};

            for (const [stageKey, cards] of Object.entries(prev) as [PipelineStage, PipelineMemberCard[]][]) {
                next[stageKey] = (cards ?? []).filter((c) => {
                    if (c.id === memberId) {
                        movedCard = c;
                        return false;
                    }
                    return true;
                });
            }

            if (movedCard) {
                next[newStage] = [
                    ...(next[newStage] ?? []),
                    { ...movedCard, pipeline_stage: newStage },
                ];
            }

            return next;
        });

        router.patch(
            updateStage.url(memberId),
            { pipeline_stage: newStage },
            { preserveScroll: true, only: ['members', 'stats'] },
        );
    };

    const totalInFunnel = Object.values(localStats).reduce((a, b) => a + b, 0);

    const outreachColumns = stages.filter((s) =>
        (OUTREACH_STAGES as string[]).includes(s.value),
    );
    const visitorColumns = stages.filter((s) =>
        (VISITOR_STAGES as string[]).includes(s.value),
    );

    const outreachTotal = OUTREACH_STAGES.reduce(
        (sum, s) => sum + (localStats[s] ?? 0),
        0,
    );
    const visitorTotal = VISITOR_STAGES.reduce(
        (sum, s) => sum + (localStats[s] ?? 0),
        0,
    );

    return (
        <div className="flex flex-col gap-6 px-4 pt-6 pb-16 md:px-8">
            {/* Header */}
            <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Outreach
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {isLoading
                            ? 'Loading…'
                            : `${totalInFunnel} contact${totalInFunnel !== 1 ? 's' : ''} in the pipeline`}
                    </p>
                </div>

                {can.manage && (
                    <Button
                        onClick={() => setAddContactOpen(true)}
                        className="shrink-0 gap-2"
                    >
                        <HugeiconsIcon icon={UserAdd01Icon} className="size-4" />
                        Add Contact
                    </Button>
                )}
            </div>

            {/* Section 1: Reaching Out */}
            <BoardSection
                title="Reaching Out"
                description="People you are meeting and inviting to church"
                count={outreachTotal}
                color="purple"
            >
                <div className="w-full overflow-x-auto pb-2">
                    <div
                        className="flex gap-4 pb-1"
                        style={{ minWidth: 'max-content' }}
                    >
                        {outreachColumns.map((column) => (
                            <PipelineColumn
                                key={column.value}
                                column={column}
                                cards={localMembers?.[column.value]}
                                canManage={can.manage}
                                isLoading={isLoading}
                                onAdvanceStage={handleAdvanceStage}
                                onSelect={setSelectedContact}
                            />
                        ))}
                    </div>
                </div>
            </BoardSection>

            {/* Section 2: Visitor Journey */}
            <BoardSection
                title="Visitor Journey"
                description="People who have attended and are on their way to membership"
                count={visitorTotal}
                color="blue"
            >
                <div className="w-full overflow-x-auto pb-2">
                    <div
                        className="flex gap-4 pb-1"
                        style={{ minWidth: 'max-content' }}
                    >
                        {visitorColumns.map((column) => (
                            <PipelineColumn
                                key={column.value}
                                column={column}
                                cards={localMembers?.[column.value]}
                                canManage={can.manage}
                                isLoading={isLoading}
                                onAdvanceStage={handleAdvanceStage}
                                onSelect={setSelectedContact}
                            />
                        ))}
                    </div>
                </div>
            </BoardSection>

            <AddContactSheet
                open={addContactOpen}
                onOpenChange={setAddContactOpen}
            />

            <ContactSheet
                contact={selectedContact}
                open={selectedContact !== null}
                onOpenChange={(o) => {
                    if (!o) setSelectedContact(null);
                }}
            />
        </div>
    );
}

function BoardSection({
    title,
    description,
    count,
    color,
    children,
}: {
    title: string;
    description: string;
    count: number;
    color: 'purple' | 'blue';
    children: ReactNode;
}) {
    const accentBg =
        color === 'purple' ? 'bg-purple-500/10' : 'bg-blue-500/10';
    const accentText =
        color === 'purple'
            ? 'text-purple-700 dark:text-purple-300'
            : 'text-blue-700 dark:text-blue-300';
    const accentBorder =
        color === 'purple'
            ? 'border-purple-200 dark:border-purple-800'
            : 'border-blue-200 dark:border-blue-800';

    return (
        <div className={`rounded-xl border ${accentBorder} ${accentBg} p-4`}>
            <div className="mb-4 flex items-baseline gap-3">
                <h2 className={`text-sm font-semibold ${accentText}`}>
                    {title}
                </h2>
                <span className="text-xs text-muted-foreground">
                    {description}
                </span>
                <span
                    className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-medium ${accentText} ${accentBg} border ${accentBorder}`}
                >
                    {count}
                </span>
            </div>
            {children}
        </div>
    );
}

PipelinePage.layout = (page: ReactNode) => (
    <AppLayout breadcrumbs={[{ title: 'Outreach', href: '/visitors/pipeline' }]}>
        {page}
    </AppLayout>
);

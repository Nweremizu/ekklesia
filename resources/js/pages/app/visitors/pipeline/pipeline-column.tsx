import { AnimatePresence, motion } from 'motion/react';
import type {
    PipelineColumnDef,
    PipelineMemberCard,
    PipelineStage,
} from '@/types/visitors';
import { PipelineCard } from './pipeline-card';
import { PipelineColumnSkeleton } from './pipeline-skeleton';

const COLUMN_COLOR_CLASSES: Record<string, string> = {
    purple: 'bg-purple-500',
    indigo: 'bg-indigo-500',
    blue: 'bg-blue-500',
    cyan: 'bg-cyan-500',
    teal: 'bg-teal-500',
    yellow: 'bg-yellow-500',
    green: 'bg-green-500',
    gray: 'bg-gray-400',
};

interface Props {
    column: PipelineColumnDef;
    cards: PipelineMemberCard[] | undefined;
    canManage: boolean;
    isLoading: boolean;
    onAdvanceStage: (id: string, stage: PipelineStage) => void;
    onSelect: (card: PipelineMemberCard) => void;
}

export function PipelineColumn({
    column,
    cards,
    canManage,
    isLoading,
    onAdvanceStage,
    onSelect,
}: Props) {
    const dotColor = COLUMN_COLOR_CLASSES[column.color] ?? 'bg-gray-400';
    const count = cards?.length ?? 0;

    return (
        <div className="flex w-56 shrink-0 flex-col gap-3">
            {/* Column header */}
            <div className="flex items-center gap-2 px-1">
                <span className={`size-2 shrink-0 rounded-full ${dotColor}`} />
                <span className="text-sm font-medium text-foreground">
                    {column.label}
                </span>
                {!isLoading && (
                    <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground tabular-nums">
                        {count}
                    </span>
                )}
            </div>

            {/* Cards */}
            <div className="flex flex-col gap-2">
                {isLoading ? (
                    <PipelineColumnSkeleton />
                ) : count === 0 ? (
                    <div className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                        No contacts here
                    </div>
                ) : (
                    <AnimatePresence initial={false}>
                        {cards!.map((card) => (
                            <motion.div
                                key={card.id}
                                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                            >
                                <PipelineCard
                                    card={card}
                                    canManage={canManage}
                                    onAdvanceStage={onAdvanceStage}
                                    onSelect={onSelect}
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
}

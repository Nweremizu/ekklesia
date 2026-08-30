import { CheckmarkCircle01Icon, Phone01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Link, router } from '@inertiajs/react';
import { formatDistanceToNow } from 'date-fns';
import type { ReactNode } from 'react';
import { show } from '@/actions/App/Http/Controllers/MemberController';
import { complete, destroy } from '@/actions/App/Http/Controllers/FollowUpController';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import type { FollowUpRow, FollowUpsPageProps } from '@/types/visitors';
import { PIPELINE_STAGE_LABELS } from '@/types/visitors';

const PRIORITY_BADGE_CLASSES: Record<string, string> = {
    urgent: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
    high: 'bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300',
    normal: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
    low: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

function FollowUpRowItem({
    followUp,
    canManage,
}: {
    followUp: FollowUpRow;
    canManage: boolean;
}) {
    const dueDateAgo = followUp.due_date
        ? formatDistanceToNow(new Date(followUp.due_date), { addSuffix: true })
        : null;

    const handleComplete = () => {
        router.post(complete.url(followUp.id), {}, { preserveScroll: true });
    };

    const handleDestroy = () => {
        router.delete(destroy.url(followUp.id), { preserveScroll: true });
    };

    return (
        <div
            className={`flex items-start gap-3 rounded-lg border p-3 ${
                followUp.is_overdue
                    ? 'border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30'
                    : 'border-border bg-card'
            }`}
        >
            {/* Member avatar */}
            {followUp.member && (
                <img
                    src={followUp.member.photo}
                    alt={followUp.member.display_name}
                    className="mt-0.5 size-9 shrink-0 rounded-full object-cover"
                />
            )}

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                    {followUp.member && (
                        <Link
                            href={show.url(followUp.member.id)}
                            className="text-sm font-medium text-foreground hover:underline"
                        >
                            {followUp.member.display_name}
                        </Link>
                    )}
                    {followUp.member?.pipeline_stage && (
                        <Badge variant="secondary" className="text-[10px]">
                            {PIPELINE_STAGE_LABELS[followUp.member.pipeline_stage]}
                        </Badge>
                    )}
                    <span
                        className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            PRIORITY_BADGE_CLASSES[followUp.priority] ?? ''
                        }`}
                    >
                        {followUp.priority_label}
                    </span>
                </div>

                <p className="mt-0.5 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                        {followUp.type_label}
                    </span>
                    {followUp.subject && ` · ${followUp.subject}`}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                    {dueDateAgo && (
                        <span
                            className={
                                followUp.is_overdue ? 'text-red-600 font-medium' : ''
                            }
                        >
                            Due {dueDateAgo}
                        </span>
                    )}
                    {followUp.assigned_to && (
                        <span>Assigned to {followUp.assigned_to.name}</span>
                    )}
                </div>

                {followUp.notes && (
                    <p className="mt-1.5 text-xs text-muted-foreground line-clamp-2">
                        {followUp.notes}
                    </p>
                )}
            </div>

            {canManage && followUp.status !== 'completed' && (
                <div className="flex shrink-0 gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 gap-1 text-xs"
                        onClick={handleComplete}
                        title="Mark complete"
                    >
                        <HugeiconsIcon
                            icon={CheckmarkCircle01Icon}
                            className="size-3.5"
                        />
                    </Button>
                </div>
            )}
        </div>
    );
}

function FollowUpListSkeleton() {
    return (
        <div className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
                <div
                    key={i}
                    className="flex items-start gap-3 rounded-lg border border-border p-3"
                >
                    <Skeleton className="mt-0.5 size-9 shrink-0 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-3 w-32" />
                        <Skeleton className="h-2.5 w-48" />
                        <Skeleton className="h-2.5 w-24" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function FollowUpsPage({
    myFollowUps,
    unassigned,
    overdue,
    can,
}: FollowUpsPageProps) {
    const overdueCount = overdue?.length ?? 0;

    return (
        <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-6 pb-16 md:px-8">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Follow-ups
                </h1>
                <p className="text-sm text-muted-foreground">
                    Pastoral contact tasks assigned to you and your team
                </p>
            </div>

            <Tabs defaultValue="mine">
                <TabsList variant="line" className="w-full justify-start">
                    <TabsTrigger value="mine">My Tasks</TabsTrigger>
                    <TabsTrigger value="unassigned">Unassigned</TabsTrigger>
                    <TabsTrigger value="overdue" className="gap-1.5">
                        Overdue
                        {overdueCount > 0 && (
                            <span className="rounded-full bg-red-100 px-1.5 text-[11px] font-medium text-red-700 dark:bg-red-950 dark:text-red-300">
                                {overdueCount}
                            </span>
                        )}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="mine" className="mt-4">
                    {myFollowUps === undefined ? (
                        <FollowUpListSkeleton />
                    ) : myFollowUps.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
                            No follow-ups due this week
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {myFollowUps.map((f) => (
                                <FollowUpRowItem
                                    key={f.id}
                                    followUp={f}
                                    canManage={can.manage}
                                />
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="unassigned" className="mt-4">
                    {unassigned === undefined ? (
                        <FollowUpListSkeleton />
                    ) : unassigned.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
                            No unassigned follow-ups
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {unassigned.map((f) => (
                                <FollowUpRowItem
                                    key={f.id}
                                    followUp={f}
                                    canManage={can.manage}
                                />
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="overdue" className="mt-4">
                    {overdue === undefined ? (
                        <FollowUpListSkeleton />
                    ) : overdue.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
                            No overdue follow-ups
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            {overdue.map((f) => (
                                <FollowUpRowItem
                                    key={f.id}
                                    followUp={f}
                                    canManage={can.manage}
                                />
                            ))}
                        </div>
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
}

FollowUpsPage.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[{ title: 'Follow-ups', href: '/follow-ups' }]}
    >
        {page}
    </AppLayout>
);

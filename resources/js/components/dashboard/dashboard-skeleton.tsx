import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

function SkeletonCard({
    className,
    children,
}: {
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <div
            className={cn(
                'relative flex flex-col overflow-hidden rounded-xl border border-border bg-neutral-100 p-1 dark:bg-muted',
                className,
            )}
        >
            {children}
        </div>
    );
}

function SkeletonCardInner({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative flex h-full w-full flex-col gap-3 rounded-xl bg-card p-4">
            {children}
        </div>
    );
}

function MetricCardsSkeleton() {
    return (
        <div className="grid gap-3 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
                <SkeletonCard key={i}>
                    <div className="flex items-center justify-between p-2 pb-1">
                        <Skeleton className="h-3 w-24" />
                        <Skeleton className="size-4 rounded" />
                    </div>
                    <SkeletonCardInner>
                        <div className="flex items-end justify-between">
                            <div className="flex flex-col gap-2">
                                <Skeleton className="h-8 w-20" />
                                <Skeleton className="h-3 w-32" />
                            </div>
                            <Skeleton className="h-10 w-16 rounded-lg" />
                        </div>
                    </SkeletonCardInner>
                </SkeletonCard>
            ))}
        </div>
    );
}

function AttendanceChartSkeleton() {
    const barHeights = [55, 70, 45, 80, 60, 90, 65, 75, 50, 85, 70, 60];

    return (
        <SkeletonCard>
            <div className="flex items-center justify-between p-2 pb-1">
                <Skeleton className="h-3.5 w-36" />
                <Skeleton className="h-8 w-40 rounded-lg" />
            </div>
            <SkeletonCardInner>
                <div className="flex items-end gap-1.5 pt-4 pb-2 h-[200px]">
                    {barHeights.map((h, i) => (
                        <Skeleton
                            key={i}
                            className="flex-1 rounded-t-sm"
                            style={{ height: `${h}%` }}
                        />
                    ))}
                </div>
                <div className="flex justify-between pt-1">
                    {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} className="h-2.5 w-6" />
                    ))}
                </div>
            </SkeletonCardInner>
        </SkeletonCard>
    );
}

function ActivityPulseSkeleton() {
    return (
        <SkeletonCard className="w-full">
            <div className="flex items-center justify-between p-2 pb-1">
                <Skeleton className="h-3.5 w-28" />
            </div>
            <SkeletonCardInner>
                <div className="flex gap-2 pb-2">
                    {[0, 1, 2].map((i) => (
                        <Skeleton key={i} className="h-7 flex-1 rounded-full" />
                    ))}
                </div>
                <div className="flex flex-col gap-3 pt-1">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex items-center gap-3">
                            <Skeleton className="size-8 shrink-0 rounded-full" />
                            <div className="flex flex-col gap-1.5 flex-1">
                                <Skeleton className="h-3 w-3/4" />
                                <Skeleton className="h-2.5 w-1/2" />
                            </div>
                        </div>
                    ))}
                </div>
            </SkeletonCardInner>
        </SkeletonCard>
    );
}

function AtRiskTableSkeleton() {
    return (
        <SkeletonCard>
            <div className="flex items-center justify-between p-2 pb-1">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-8 w-56 rounded-lg" />
            </div>
            <SkeletonCardInner>
                <div className="flex flex-col gap-3">
                    <div className="flex gap-4 border-b border-border pb-2">
                        {['w-8', 'flex-1', 'w-24', 'w-24', 'w-20'].map(
                            (w, i) => (
                                <Skeleton key={i} className={cn('h-3', w)} />
                            ),
                        )}
                    </div>
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="flex items-center gap-4 py-1">
                            <Skeleton className="size-4 shrink-0 rounded" />
                            <div className="flex flex-1 items-center gap-2">
                                <Skeleton className="size-7 shrink-0 rounded-full" />
                                <Skeleton className="h-3 w-28" />
                            </div>
                            <Skeleton className="h-3 w-24" />
                            <Skeleton className="h-3 w-24" />
                            <Skeleton className="h-5 w-20 rounded-full" />
                        </div>
                    ))}
                </div>
            </SkeletonCardInner>
        </SkeletonCard>
    );
}

export function DashboardSkeleton() {
    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-5 lg:grid-cols-12">
                <div className="flex flex-col gap-5 lg:col-span-9">
                    <MetricCardsSkeleton />
                    <AttendanceChartSkeleton />
                </div>
                <div className="flex lg:col-span-3">
                    <ActivityPulseSkeleton />
                </div>
            </div>
            <AtRiskTableSkeleton />
        </div>
    );
}

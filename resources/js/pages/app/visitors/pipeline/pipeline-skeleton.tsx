import { Skeleton } from '@/components/ui/skeleton';

function SkeletonCard() {
    return (
        <div className="flex flex-col gap-2.5 rounded-lg border border-border bg-card p-3">
            <div className="flex items-center gap-2.5">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-2.5 w-24" />
                </div>
            </div>
            <div className="flex gap-1.5">
                <Skeleton className="h-4 w-16 rounded-full" />
                <Skeleton className="h-4 w-20 rounded-full" />
            </div>
            <Skeleton className="h-2.5 w-28" />
        </div>
    );
}

export function PipelineColumnSkeleton() {
    return (
        <div className="flex flex-col gap-2">
            {[0, 1, 2].map((i) => (
                <SkeletonCard key={i} />
            ))}
        </div>
    );
}

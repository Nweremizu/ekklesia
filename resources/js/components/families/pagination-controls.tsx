import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { FamilyPagination } from '@/types/families';

const PER_PAGE_OPTIONS = [15, 30, 50, 100] as const;

interface Props {
    pagination: FamilyPagination;
    perPage: number;
    onPerPageChange: (perPage: number) => void;
    onPageChange: (page: number) => void;
}

export function FamilyPaginationControls({
    pagination,
    perPage,
    onPerPageChange,
    onPageChange,
}: Props) {
    const canGoPrevious = pagination.current_page > 1;
    const canGoNext = pagination.current_page < pagination.last_page;
    const pageItems = buildPageItems(
        pagination.current_page,
        pagination.last_page,
    );

    return (
        <div className="mt-2 flex h-auto! flex-col gap-3 rounded-xl border border-border/60 bg-card/50 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span>
                    {pagination.total === 0
                        ? 'No families'
                        : `Showing ${pagination.from ?? 0}-${pagination.to ?? 0} of ${pagination.total}`}
                </span>

                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                        Per page
                    </span>
                    <Select
                        value={String(perPage)}
                        onValueChange={(value) =>
                            onPerPageChange(Number(value))
                        }
                    >
                        <SelectTrigger className="h-8 w-23">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {PER_PAGE_OPTIONS.map((option) => (
                                <SelectItem key={option} value={String(option)}>
                                    {option}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {pagination.last_page > 1 && (
                <Pagination className="mx-0 w-auto justify-start sm:justify-end">
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                href="#"
                                onClick={(event) => {
                                    event.preventDefault();

                                    if (!canGoPrevious) {
                                        return;
                                    }

                                    onPageChange(pagination.current_page - 1);
                                }}
                                className={
                                    !canGoPrevious
                                        ? 'pointer-events-none opacity-50'
                                        : ''
                                }
                            />
                        </PaginationItem>

                        {pageItems.map((item, index) => (
                            <PaginationItem key={`${item}-${index}`}>
                                {item === 'ellipsis' ? (
                                    <PaginationEllipsis />
                                ) : (
                                    <PaginationLink
                                        href="#"
                                        isActive={
                                            item === pagination.current_page
                                        }
                                        onClick={(event) => {
                                            event.preventDefault();

                                            if (
                                                item === pagination.current_page
                                            ) {
                                                return;
                                            }

                                            onPageChange(item);
                                        }}
                                    >
                                        {item}
                                    </PaginationLink>
                                )}
                            </PaginationItem>
                        ))}

                        <PaginationItem>
                            <PaginationNext
                                href="#"
                                onClick={(event) => {
                                    event.preventDefault();

                                    if (!canGoNext) {
                                        return;
                                    }

                                    onPageChange(pagination.current_page + 1);
                                }}
                                className={
                                    !canGoNext
                                        ? 'pointer-events-none opacity-50'
                                        : ''
                                }
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            )}
        </div>
    );
}

function buildPageItems(
    currentPage: number,
    lastPage: number,
): Array<number | 'ellipsis'> {
    const pages = new Set<number>();

    pages.add(1);
    pages.add(lastPage);

    for (let page = currentPage - 1; page <= currentPage + 1; page++) {
        if (page >= 1 && page <= lastPage) {
            pages.add(page);
        }
    }

    const sorted = Array.from(pages).sort((a, b) => a - b);
    const items: Array<number | 'ellipsis'> = [];

    sorted.forEach((page, index) => {
        if (index > 0) {
            const previous = sorted[index - 1];

            if (page - previous > 1) {
                items.push('ellipsis');
            }
        }

        items.push(page);
    });

    return items;
}

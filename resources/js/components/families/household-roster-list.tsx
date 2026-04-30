import { Crown02Icon, Delete02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { FamilyMemberRow } from '@/types/families';

export function HouseholdRosterList({
    members,
    canManage,
    onRemove,
}: {
    members: FamilyMemberRow[];
    canManage: boolean;
    onRemove: (memberId: string) => void;
}) {
    if (members.length === 0) {
        return (
            <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-5 py-10 text-center">
                <p className="font-medium text-foreground">No linked members</p>
                <p className="mt-2 text-sm text-muted-foreground">
                    Add existing members or create new ones from this family to
                    build the household.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-background">
            <div className="hidden grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)_auto] gap-4 border-b border-border/70 px-5 py-3 text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase md:grid">
                <span>Member</span>
                <span>Contact</span>
                <span className="justify-self-end">Actions</span>
            </div>

            <ul className="divide-y divide-border/60">
                {members.map((member) => (
                    <li
                        key={member.id}
                        className="grid gap-3 px-4 py-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,0.9fr)_auto] md:items-center md:px-5"
                    >
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="truncate font-medium text-foreground">
                                    {member.display_name}
                                </p>
                                {member.is_head && (
                                    <Badge
                                        variant="secondary"
                                        className="gap-1 rounded-full"
                                    >
                                        <HugeiconsIcon
                                            icon={Crown02Icon}
                                            className="size-3.5"
                                            aria-hidden
                                        />
                                        Head
                                    </Badge>
                                )}
                                {member.membership_status && (
                                    <Badge
                                        variant="outline"
                                        className="rounded-full capitalize"
                                    >
                                        {member.membership_status}
                                    </Badge>
                                )}
                            </div>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {member.membership_type
                                    ? `${member.membership_type} member`
                                    : 'Membership type not set'}
                                {member.age !== null
                                    ? ` · ${member.age} years old`
                                    : ''}
                            </p>
                        </div>

                        <div className="text-sm text-muted-foreground">
                            <p>{member.phone ?? 'No phone on file'}</p>
                            <p>{member.email ?? 'No email on file'}</p>
                        </div>

                        <div className="flex justify-end">
                            {canManage && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onRemove(member.id)}
                                    className="gap-1.5 text-muted-foreground hover:text-destructive"
                                >
                                    <HugeiconsIcon
                                        icon={Delete02Icon}
                                        className="size-4"
                                        aria-hidden
                                    />
                                    Remove
                                </Button>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

import {
    Add01Icon,
    Archive02Icon,
    Edit02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    detachMember,
    edit,
    index,
} from '@/actions/App/Http/Controllers/FamilyController';
import { FamilyValidationBanner } from '@/components/families/family-validation-banner';
import { HouseholdRosterList } from '@/components/families/household-roster-list';
import { AddFamilyMemberDialog } from '@/components/modals/add-family-member-dialog';
import { ArchiveFamilyDialog } from '@/components/modals/archive-family-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import type { FamilyShowPageProps } from '@/types/families';

export default function FamilyShowPage({
    family,
    members,
    available_members,
    form,
    can,
}: FamilyShowPageProps) {
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isArchiveOpen, setIsArchiveOpen] = useState(false);

    return (
        <>
            <Head title={family.name} />

            <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
                <Link
                    href={index.url()}
                    prefetch
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    Back to families
                </Link>

                <header className="grid gap-6 rounded-[2rem] border border-border/70 bg-background p-6 shadow-[0_18px_48px_-40px_color-mix(in_oklab,var(--foreground)_20%,transparent)] lg:grid-cols-[minmax(0,1fr)_18rem]">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            {family.status_flags.map((flag) => (
                                <Badge
                                    key={flag}
                                    variant={
                                        flag === 'archived'
                                            ? 'secondary'
                                            : 'outline'
                                    }
                                    className="rounded-full capitalize"
                                >
                                    {flag.replaceAll('_', ' ')}
                                </Badge>
                            ))}
                        </div>

                        <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight text-foreground">
                            {family.name}
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                            {family.preferred_salutation ??
                                'Household workspace for linked members, contact details, and operational notes.'}
                        </p>

                        <dl className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <Metric label="Head">
                                {family.head?.display_name ?? 'Not assigned'}
                            </Metric>
                            <Metric label="Members">
                                {family.member_count.toLocaleString()}
                            </Metric>
                            <Metric label="Primary phone">
                                {family.primary_phone ?? 'Missing'}
                            </Metric>
                            <Metric label="Primary email">
                                {family.primary_email ?? 'Missing'}
                            </Metric>
                        </dl>
                    </div>

                    <div className="flex flex-col gap-2">
                        {can.update && (
                            <Link href={edit.url(family.id)} prefetch>
                                <Button className="w-full justify-start gap-2">
                                    <HugeiconsIcon
                                        icon={Edit02Icon}
                                        className="size-4"
                                        aria-hidden
                                    />
                                    Edit family info
                                </Button>
                            </Link>
                        )}
                        {can.update && (
                            <Button
                                id="family-add-member-button"
                                type="button"
                                variant="outline"
                                className="justify-start gap-2"
                                onClick={() => setIsAddOpen(true)}
                                disabled={family.is_archived}
                            >
                                <HugeiconsIcon
                                    icon={Add01Icon}
                                    className="size-4"
                                    aria-hidden
                                />
                                Add member
                            </Button>
                        )}
                        {can.archive && !family.is_archived && (
                            <Button
                                type="button"
                                variant="ghost"
                                className="justify-start gap-2 text-muted-foreground hover:text-destructive"
                                onClick={() => setIsArchiveOpen(true)}
                            >
                                <HugeiconsIcon
                                    icon={Archive02Icon}
                                    className="size-4"
                                    aria-hidden
                                />
                                Archive family
                            </Button>
                        )}
                    </div>
                </header>

                <FamilyValidationBanner flags={family.status_flags} />

                <Tabs defaultValue="overview" className="gap-5">
                    <TabsList variant="line" className="w-full justify-start">
                        <TabsTrigger id="family-tab-overview" value="overview">
                            Overview
                        </TabsTrigger>
                        <TabsTrigger id="family-tab-members" value="members">
                            Members
                        </TabsTrigger>
                        <TabsTrigger id="family-tab-activity" value="activity">
                            Activity
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent
                        value="overview"
                        className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]"
                    >
                        <Card>
                            <CardHeader>
                                <CardTitle>Household summary</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 sm:grid-cols-2">
                                <Detail label="Address">
                                    {family.address ?? 'No address on file'}
                                </Detail>
                                <Detail label="Tags">
                                    {family.tags.length > 0
                                        ? family.tags.join(', ')
                                        : 'No tags'}
                                </Detail>
                                <Detail label="Notes" className="sm:col-span-2">
                                    {family.notes ?? 'No notes recorded'}
                                </Detail>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Household state</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Detail label="Archived">
                                    {family.is_archived ? 'Yes' : 'No'}
                                </Detail>
                                <Detail label="Created">
                                    {family.created_at ?? 'Unknown'}
                                </Detail>
                                <Detail label="Updated">
                                    {family.updated_at ?? 'Unknown'}
                                </Detail>
                                {family.archived_at && (
                                    <Detail label="Archived at">
                                        {family.archived_at}
                                    </Detail>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="members" className="space-y-4">
                        <HouseholdRosterList
                            members={members}
                            canManage={can.update && !family.is_archived}
                            onRemove={(memberId) =>
                                router.delete(
                                    detachMember.url([family.id, memberId]),
                                    { preserveScroll: true },
                                )
                            }
                        />
                    </TabsContent>

                    <TabsContent value="activity">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent activity</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-muted-foreground">
                                <p>
                                    Family created:{' '}
                                    {family.created_at ?? 'Unknown'}
                                </p>
                                <p>
                                    Last updated:{' '}
                                    {family.updated_at ?? 'Unknown'}
                                </p>
                                {family.archived_at ? (
                                    <p>Archived: {family.archived_at}</p>
                                ) : (
                                    <p>This family is currently active.</p>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>

            <AddFamilyMemberDialog
                open={isAddOpen}
                onOpenChange={setIsAddOpen}
                familyId={family.id}
                availableMembers={available_members}
                defaults={form.membership}
            />

            <ArchiveFamilyDialog
                familyId={family.id}
                familyName={family.name}
                open={isArchiveOpen}
                onOpenChange={setIsArchiveOpen}
            />
        </>
    );
}

FamilyShowPage.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Families', href: '/families' },
            { title: 'Details', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);

function Metric({
    label,
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <dt className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-foreground">
                {children}
            </dd>
        </div>
    );
}

function Detail({
    label,
    children,
    className = '',
}: {
    label: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={className}>
            <p className="text-[11px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
                {label}
            </p>
            <p className="mt-1 text-sm leading-6 text-foreground">{children}</p>
        </div>
    );
}

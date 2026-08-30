import { ArrowLeft01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import type { FormEvent, ReactNode } from 'react';
import { useMemo, useState } from 'react';
import {
    destroy as destroyMember,
    destroyNote,
    index,
    storeNote,
    updateNote,
} from '@/actions/App/Http/Controllers/MemberController';
import { DeleteMemberDialog } from '@/components/modals/delete-member-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AppLayout from '@/layouts/app-layout';
import { formatDuration } from '@/lib/utils';
import type {
    MemberNoteRow,
    NoteFormData,
    PageProps,
} from '@/pages/app/members/sub-types';
import { MemberAboutTab } from './show/member-about-tab';
import { MemberActivityTab } from './show/member-activity-tab';
import { MemberHeader } from './show/member-header';
import { MemberNotesTab } from './show/member-notes-tab';
import { MemberPipelineTab } from './show/member-pipeline-tab';
import {
    buildMockMemberData,
    resolveMockMemberScenario,
} from './show/mock-data';

export default function MemberShowPage({
    member,
    notes,
    activity,
    attendance,
    pipeline,
    followUps,
    can,
}: PageProps) {
    const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
    const [pendingDeleteNoteId, setPendingDeleteNoteId] = useState<
        string | null
    >(null);
    const [isDeleteMemberDialogOpen, setIsDeleteMemberDialogOpen] =
        useState(false);
    const [editingDraft, setEditingDraft] = useState<NoteFormData>({
        type: 'general',
        content: '',
        is_private: false,
    });

    const mockScenario = useMemo(() => resolveMockMemberScenario(), []);
    const mockData = useMemo(
        () => buildMockMemberData(mockScenario, member.id),
        [mockScenario, member.id],
    );

    const pageMember = mockData?.member ?? member;
    const pageNotes = mockData?.notes ?? notes;
    const pageActivity = mockData?.activity ?? activity;
    const pageAttendance = mockData?.attendance ?? attendance;
    const pageCan = mockData?.can ?? can;

    const noteForm = useForm<NoteFormData>({
        type: 'general',
        content: '',
        is_private: false,
    });

    const submitNote = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        noteForm.post(storeNote.url(pageMember.id), {
            preserveScroll: true,
            onSuccess: () => {
                noteForm.reset();
            },
        });
    };

    const startEdit = (note: MemberNoteRow) => {
        setEditingNoteId(note.id);
        setEditingDraft({
            type: note.type,
            content: note.content,
            is_private: note.is_private,
        });
    };

    const submitEdit = (noteId: string) => {
        router.put(updateNote.url([pageMember.id, noteId]), editingDraft, {
            preserveScroll: true,
            onSuccess: () => {
                setEditingNoteId(null);
            },
        });
    };

    const deleteNote = (noteId: string) => {
        setPendingDeleteNoteId(noteId);
    };

    const confirmDeleteNote = () => {
        if (pendingDeleteNoteId === null) {
            return;
        }

        router.delete(destroyNote.url([pageMember.id, pendingDeleteNoteId]), {
            preserveScroll: true,
            onFinish: () => {
                setPendingDeleteNoteId(null);
            },
        });
    };

    const confirmDeleteMember = () => {
        router.delete(destroyMember.url(pageMember.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleteMemberDialogOpen(false);
            },
        });
    };

    const memberSinceLabel = useMemo(
        () => formatDuration(pageMember.joined_at),
        [pageMember.joined_at],
    );
    const locationLine = [pageMember.city, pageMember.state]
        .filter(Boolean)
        .join(', ');
    const fullLocation =
        [pageMember.address, locationLine].filter(Boolean).join(' · ') ||
        locationLine ||
        pageMember.address ||
        null;

    return (
        <>
            <Head title={`${pageMember.display_name} — Member`} />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-6 pb-16 md:px-8 md:pt-8">
                <Link
                    href={index()}
                    prefetch
                    className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                    <HugeiconsIcon
                        icon={ArrowLeft01Icon}
                        className="size-4"
                        aria-hidden
                    />
                    All members
                </Link>

                <MemberHeader
                    member={pageMember}
                    can={pageCan}
                    attendance={pageAttendance}
                    activity={pageActivity}
                    notesCount={pageNotes.length}
                    memberSinceLabel={memberSinceLabel}
                    fullLocation={fullLocation}
                    onDeleteClick={() => setIsDeleteMemberDialogOpen(true)}
                />

                <Tabs defaultValue="about" className="mt-12">
                    <TabsList variant="line" className="w-full justify-start">
                        <TabsTrigger value="about">About</TabsTrigger>
                        <TabsTrigger value="notes" className="gap-1.5">
                            Notes
                            <span className="rounded-full bg-foreground/6 px-1.5 py-0 text-[11px] font-medium text-muted-foreground tabular-nums">
                                {pageNotes.length}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger value="activity">Activity</TabsTrigger>
                        {pipeline && (
                            <TabsTrigger value="pipeline">
                                Pipeline
                            </TabsTrigger>
                        )}
                    </TabsList>

                    <TabsContent value="about" className="mt-2">
                        <MemberAboutTab member={pageMember} />
                    </TabsContent>

                    <TabsContent value="notes" className="mt-8 space-y-10">
                        <MemberNotesTab
                            notes={pageNotes}
                            canManageNotes={pageCan.manageNotes}
                            noteForm={noteForm}
                            editingNoteId={editingNoteId}
                            editingDraft={editingDraft}
                            setEditingDraft={setEditingDraft}
                            onSubmitNote={submitNote}
                            onStartEdit={startEdit}
                            onSubmitEdit={submitEdit}
                            onCancelEdit={() => setEditingNoteId(null)}
                            onDeleteNote={deleteNote}
                        />
                    </TabsContent>

                    <TabsContent value="activity" className="mt-8 space-y-12">
                        <MemberActivityTab
                            activity={pageActivity}
                            attendance={pageAttendance}
                        />
                    </TabsContent>

                    {pipeline && (
                        <TabsContent value="pipeline" className="mt-2">
                            <MemberPipelineTab
                                member={pageMember}
                                pipeline={pipeline}
                                followUps={followUps}
                                canManage={pageCan.manage_pipeline}
                            />
                        </TabsContent>
                    )}
                </Tabs>
            </div>

            <DeleteMemberDialog
                member={pageMember}
                confirmDeleteMember={confirmDeleteMember}
                confirmDeleteNote={confirmDeleteNote}
                isDeleteMemberDialogOpen={isDeleteMemberDialogOpen}
                pendingDeleteNoteId={pendingDeleteNoteId}
                setPendingDeleteNoteId={setPendingDeleteNoteId}
                setIsDeleteMemberDialogOpen={setIsDeleteMemberDialogOpen}
            />
        </>
    );
}

MemberShowPage.layout = (page: ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Members', href: '/members' },
            { title: 'Details', href: '#' },
        ]}
    >
        {page}
    </AppLayout>
);

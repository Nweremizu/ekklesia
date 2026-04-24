import { Delete01Icon, LockIcon, Plus } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import type { useForm } from '@inertiajs/react';
import { motion, useReducedMotion } from 'motion/react';
import { EmptyLine } from '@/components/members/view/activity-section';
import { Button } from '@/components/ui/button';
import {
    Field,
    FieldContent,
    FieldError,
    FieldLabel,
} from '@/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { NOTE_TYPE_LABEL } from '@/pages/app/members/show/constants';
import type {
    MemberNoteRow,
    NoteFormData,
    NoteType,
    PageProps,
} from '@/pages/app/members/sub-types';
import { NOTE_TYPES } from '@/pages/app/members/sub-types';

interface MemberNotesTabProps {
    notes: PageProps['notes'];
    canManageNotes: boolean;
    noteForm: ReturnType<typeof useForm<NoteFormData>>;
    editingNoteId: string | null;
    editingDraft: NoteFormData;
    setEditingDraft: React.Dispatch<React.SetStateAction<NoteFormData>>;
    onSubmitNote: (event: React.FormEvent<HTMLFormElement>) => void;
    onStartEdit: (note: MemberNoteRow) => void;
    onSubmitEdit: (noteId: string) => void;
    onCancelEdit: () => void;
    onDeleteNote: (noteId: string) => void;
}

export function MemberNotesTab({
    notes,
    canManageNotes,
    noteForm,
    editingNoteId,
    editingDraft,
    setEditingDraft,
    onSubmitNote,
    onStartEdit,
    onSubmitEdit,
    onCancelEdit,
    onDeleteNote,
}: MemberNotesTabProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <div className="space-y-10">
            {canManageNotes && (
                <motion.form
                    onSubmit={onSubmitNote}
                    initial={
                        prefersReducedMotion ? undefined : { opacity: 0, y: 8 }
                    }
                    animate={
                        prefersReducedMotion ? undefined : { opacity: 1, y: 0 }
                    }
                    transition={
                        prefersReducedMotion
                            ? undefined
                            : { duration: 0.22, ease: [0.23, 1, 0.32, 1] }
                    }
                    className="relative overflow-hidden rounded-xl border border-border/80 bg-card/70 p-4 shadow-sm ring-1 ring-border/40 ring-inset md:p-5"
                >
                    <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/45 to-transparent" />

                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="space-y-1">
                            <p className="text-base font-medium tracking-tight">
                                Add a note
                            </p>
                            {/* <p className="max-w-[48ch] text-sm text-muted-foreground">
                                Capture pastoral context, prayer requests, and
                                follow-up details while they are still fresh.
                            </p> */}
                        </div>

                        <p className="rounded-full bg-muted/70 px-3 py-1 text-xs text-muted-foreground">
                            Private notes stay visible only to authorized staff
                        </p>
                    </div>

                    <Field className="mt-4">
                        <FieldLabel className="sr-only">Content</FieldLabel>
                        <FieldContent>
                            <Textarea
                                value={noteForm.data.content}
                                onChange={(event) =>
                                    noteForm.setData(
                                        'content',
                                        event.target.value,
                                    )
                                }
                                placeholder="What do you want to remember?"
                                rows={4}
                                className="min-h-10 resize-none bg-background/90"
                            />
                            <FieldError
                                errors={[{ message: noteForm.errors.content }]}
                            />
                        </FieldContent>
                    </Field>

                    <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                        <div className="flex flex-wrap items-center gap-3">
                            <Field className="w-full md:w-44">
                                <FieldLabel className="sr-only">
                                    Type
                                </FieldLabel>
                                <FieldContent>
                                    <Select
                                        value={noteForm.data.type}
                                        onValueChange={(value) =>
                                            noteForm.setData(
                                                'type',
                                                value as NoteType,
                                            )
                                        }
                                    >
                                        <SelectTrigger className="bg-background/90">
                                            <SelectValue placeholder="Select note type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {NOTE_TYPES.map((type) => (
                                                <SelectItem
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    {type.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FieldContent>
                            </Field>

                            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-foreground/85 transition-colors hover:bg-muted/55">
                                <input
                                    type="checkbox"
                                    checked={noteForm.data.is_private}
                                    onChange={(event) =>
                                        noteForm.setData(
                                            'is_private',
                                            event.target.checked,
                                        )
                                    }
                                    className="size-4 rounded border-foreground/20 accent-foreground"
                                />
                                Private
                            </label>
                        </div>

                        <Button
                            type="submit"
                            size="sm"
                            disabled={
                                noteForm.processing ||
                                noteForm.data.content.trim().length === 0
                            }
                            className="min-h-11 gap-1.5"
                        >
                            <HugeiconsIcon
                                icon={Plus}
                                className="size-4"
                                aria-hidden
                            />
                            Add note
                        </Button>
                    </div>
                </motion.form>
            )}

            {notes.length === 0 ? (
                <EmptyLine
                    title="No notes yet"
                    description={
                        canManageNotes
                            ? 'Write the first note above — anything future-you should know.'
                            : 'Nothing has been recorded for this member.'
                    }
                />
            ) : (
                <section className="relative pl-7">
                    <div
                        aria-hidden
                        className="absolute top-0 bottom-0 left-2.5 w-px bg-linear-to-b from-primary/40 via-border/80 to-transparent"
                    />

                    <ol className="space-y-7">
                        {notes.map((note, index) => (
                            <motion.li
                                key={note.id}
                                initial={
                                    prefersReducedMotion
                                        ? undefined
                                        : { opacity: 0, y: 8 }
                                }
                                animate={
                                    prefersReducedMotion
                                        ? undefined
                                        : { opacity: 1, y: 0 }
                                }
                                transition={
                                    prefersReducedMotion
                                        ? undefined
                                        : {
                                              duration: 0.2,
                                              delay: Math.min(
                                                  index * 0.03,
                                                  0.16,
                                              ),
                                              ease: [0.23, 1, 0.32, 1],
                                          }
                                }
                                className="relative"
                            >
                                <span
                                    aria-hidden
                                    className="absolute top-2 -left-7 size-4 rounded-full border-2 border-background bg-primary/80 shadow-[0_0_0_3px_color-mix(in_oklab,var(--color-background)_80%,var(--color-primary)_20%)]"
                                />

                                {editingNoteId === note.id ? (
                                    <div className="space-y-3 rounded-lg border border-border/80 bg-muted/35 p-3 ring-1 ring-border/40 ring-inset">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <div className="w-full md:w-44">
                                                <Select
                                                    value={editingDraft.type}
                                                    onValueChange={(value) =>
                                                        setEditingDraft(
                                                            (current) => ({
                                                                ...current,
                                                                type: value as NoteType,
                                                            }),
                                                        )
                                                    }
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select note type" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {NOTE_TYPES.map(
                                                            (type) => (
                                                                <SelectItem
                                                                    key={
                                                                        type.value
                                                                    }
                                                                    value={
                                                                        type.value
                                                                    }
                                                                >
                                                                    {type.label}
                                                                </SelectItem>
                                                            ),
                                                        )}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-foreground/85 transition-colors hover:bg-muted/60">
                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        editingDraft.is_private
                                                    }
                                                    onChange={(event) =>
                                                        setEditingDraft(
                                                            (current) => ({
                                                                ...current,
                                                                is_private:
                                                                    event.target
                                                                        .checked,
                                                            }),
                                                        )
                                                    }
                                                    className="size-4 rounded border-foreground/20 accent-foreground"
                                                />
                                                Private
                                            </label>
                                        </div>

                                        <Textarea
                                            value={editingDraft.content}
                                            onChange={(event) =>
                                                setEditingDraft((current) => ({
                                                    ...current,
                                                    content: event.target.value,
                                                }))
                                            }
                                            rows={4}
                                        />

                                        <div className="flex items-center gap-2">
                                            <Button
                                                type="button"
                                                size="sm"
                                                onClick={() =>
                                                    onSubmitEdit(note.id)
                                                }
                                            >
                                                Save changes
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={onCancelEdit}
                                            >
                                                Cancel
                                            </Button>
                                        </div>
                                    </div>
                                ) : (
                                    <article
                                        className={cn(
                                            'group/note rounded-lg px-1 py-1.5 transition-colors duration-150 md:px-2 md:py-2',
                                            'md:hover:bg-muted/35',
                                        )}
                                    >
                                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 text-xs text-muted-foreground">
                                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                                                <span className="rounded-full bg-muted/70 px-2 py-0.5 font-medium text-foreground/80">
                                                    {NOTE_TYPE_LABEL[
                                                        note.type
                                                    ] ?? note.type}
                                                </span>
                                                {note.is_private && (
                                                    <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                                                        <HugeiconsIcon
                                                            icon={LockIcon}
                                                            className="size-3"
                                                            aria-hidden
                                                        />
                                                        Private
                                                    </span>
                                                )}
                                                <span aria-hidden>•</span>
                                                <span className="text-muted-foreground/95">
                                                    {note.author_name ??
                                                        'Unknown'}{' '}
                                                    · {note.created_at ?? '—'}
                                                </span>
                                            </div>

                                            {canManageNotes && (
                                                <div className="flex items-center gap-0.5 md:opacity-0 md:transition-opacity md:group-hover/note:opacity-100 md:focus-within:opacity-100">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 px-2 text-xs"
                                                        onClick={() =>
                                                            onStartEdit(note)
                                                        }
                                                    >
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-8 text-muted-foreground hover:text-destructive"
                                                        onClick={() =>
                                                            onDeleteNote(
                                                                note.id,
                                                            )
                                                        }
                                                        aria-label="Delete note"
                                                    >
                                                        <HugeiconsIcon
                                                            icon={Delete01Icon}
                                                            className="size-3.5"
                                                            aria-hidden
                                                        />
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                        <p className="mt-2 text-sm leading-relaxed text-pretty whitespace-pre-wrap text-foreground/92">
                                            {note.content}
                                        </p>
                                    </article>
                                )}
                            </motion.li>
                        ))}
                    </ol>
                </section>
            )}
        </div>
    );
}

import { useForm } from '@inertiajs/react';
import { archive } from '@/actions/App/Http/Controllers/FamilyController';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

export function ArchiveFamilyDialog({
    familyId,
    familyName,
    open,
    onOpenChange,
}: {
    familyId: string;
    familyName: string;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const form = useForm({
        keep_members_active: true,
        archive_note: '',
    });

    const resetAndClose = () => {
        form.reset();
        form.setData('keep_members_active', true);
        onOpenChange(false);
    };

    const submit = () => {
        form.post(archive.url(familyId), {
            preserveScroll: true,
            onSuccess: resetAndClose,
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) {
                    resetAndClose();

                    return;
                }

                onOpenChange(true);
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Archive family</DialogTitle>
                    <DialogDescription>
                        Archive {familyName} and remove it from active family
                        views while preserving its history.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    <label className="flex items-start gap-3 rounded-xl border border-border/70 p-3">
                        <Checkbox
                            checked={form.data.keep_members_active}
                            onCheckedChange={(checked) =>
                                form.setData(
                                    'keep_members_active',
                                    checked === true,
                                )
                            }
                        />
                        <span className="text-sm text-muted-foreground">
                            Keep linked members active in the directory after
                            the household is archived.
                        </span>
                    </label>

                    <Textarea
                        id="family-archive-note"
                        value={form.data.archive_note}
                        onChange={(event) =>
                            form.setData('archive_note', event.target.value)
                        }
                        rows={4}
                        placeholder="Optional archive note"
                    />
                </div>

                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={resetAndClose}
                    >
                        Cancel
                    </Button>
                    <Button
                        id="archive-family-submit"
                        type="button"
                        variant="destructive"
                        onClick={submit}
                        disabled={form.processing}
                    >
                        {form.processing ? 'Archiving…' : 'Archive family'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

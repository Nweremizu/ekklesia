import { AlertCircle, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { FamilyStatusFlag } from '@/types/families';

const FLAG_LABELS: Record<FamilyStatusFlag, string> = {
    archived: 'This household is archived and hidden from active family views.',
    incomplete:
        'This household still has unresolved setup issues and should be reviewed.',
    no_head_assigned: 'No head of household has been assigned yet.',
    missing_primary_contact:
        'No family-level primary phone or email has been recorded yet.',
    no_members: 'This family has no linked members yet.',
};

export function FamilyValidationBanner({
    flags,
}: {
    flags: FamilyStatusFlag[];
}) {
    if (flags.length === 0) {
        return (
            <Alert>
                <HugeiconsIcon
                    icon={CheckmarkCircle02Icon}
                    className="size-4 text-emerald-500"
                    aria-hidden
                />
                <AlertTitle>Family record is in good shape</AlertTitle>
                <AlertDescription>
                    The household has a head, contact information, and linked
                    members.
                </AlertDescription>
            </Alert>
        );
    }

    return (
        <Alert variant="destructive">
            <HugeiconsIcon icon={AlertCircle} className="size-4" aria-hidden />
            <AlertTitle>Household needs attention</AlertTitle>
            <AlertDescription>
                <ul className="list-disc pl-5">
                    {flags.map((flag) => (
                        <li key={flag}>{FLAG_LABELS[flag]}</li>
                    ))}
                </ul>
            </AlertDescription>
        </Alert>
    );
}

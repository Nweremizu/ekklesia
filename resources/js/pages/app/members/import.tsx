import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { create, store } from '@/actions/App/Http/Controllers/MemberImportController';
import { index } from '@/actions/App/Http/Controllers/MemberController';
import AppLayout from '@/layouts/app-layout';

interface ImportRow {
    row: number;
    outcome: 'imported' | 'duplicate' | 'error';
    name: string;
    reason?: string;
    errors?: Record<string, string[]>;
}

interface ImportResult {
    imported: number;
    skipped: number;
    errors: number;
    rows: ImportRow[];
}

interface ImportPageProps {
    result: ImportResult | null;
    can: { import: boolean };
    maxRows: number;
}

const OUTCOME_STYLES: Record<ImportRow['outcome'], string> = {
    imported: 'text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950/40',
    duplicate: 'text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-950/40',
    error: 'text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40',
};

const DUPLICATE_REASON: Record<string, string> = {
    email: 'Same email address already exists.',
    name_and_phone: 'Same name and phone number already exists.',
};

export default function MemberImportPage({
    result,
    can,
    maxRows,
}: ImportPageProps) {
    const { data, setData, post, processing, errors, reset } = useForm<{
        file: File | null;
    }>({ file: null });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(store.url(), {
            forceFormData: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <>
            <Head title="Import Members" />

            <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-6 pb-16 md:px-6 md:pt-8">
                <div className="mb-6 flex items-center gap-3">
                    <Link
                        href={index.url()}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        ← Members
                    </Link>
                </div>

                <div className="mb-8">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Import Members
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Upload a CSV file to bulk-import members. Duplicates are
                        detected by email address or matching name and phone number.
                    </p>
                </div>

                {/* Upload form */}
                {can.import && (
                    <section className="rounded-xl border border-border bg-card p-6 shadow-xs mb-6">
                        <h2 className="text-base font-medium mb-4">Upload CSV file</h2>

                        <div className="mb-4 rounded-lg border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground space-y-1">
                            <p className="font-medium text-foreground">Expected columns (header row required):</p>
                            <p>
                                <code className="rounded bg-muted px-1 py-0.5 text-xs font-mono">
                                    First Name, Last Name, Email, Phone, Gender, Date of Birth, Status, Type, Joined At
                                </code>
                            </p>
                            <p className="text-xs">
                                Required: <strong>First Name</strong>, <strong>Last Name</strong>. All others are optional.
                                Maximum {maxRows.toLocaleString()} rows per import.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label
                                    htmlFor="csv-file"
                                    className="block text-sm font-medium mb-1.5"
                                >
                                    CSV file
                                </label>
                                <input
                                    id="csv-file"
                                    type="file"
                                    accept=".csv,text/csv"
                                    onChange={(e) =>
                                        setData('file', e.target.files?.[0] ?? null)
                                    }
                                    className="block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                                {errors.file && (
                                    <p className="mt-1.5 text-sm text-destructive">
                                        {errors.file}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing || !data.file}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs transition-opacity disabled:opacity-50"
                            >
                                {processing ? 'Importing…' : 'Import'}
                            </button>
                        </form>
                    </section>
                )}

                {/* Results */}
                {result && (
                    <section className="rounded-xl border border-border bg-card shadow-xs overflow-hidden">
                        <div className="flex items-center justify-between border-b border-border px-6 py-4">
                            <h2 className="text-base font-medium">Import results</h2>
                            <div className="flex gap-4 text-sm">
                                <span className="text-green-600 dark:text-green-400 font-medium">
                                    {result.imported} imported
                                </span>
                                {result.skipped > 0 && (
                                    <span className="text-yellow-600 dark:text-yellow-400 font-medium">
                                        {result.skipped} skipped
                                    </span>
                                )}
                                {result.errors > 0 && (
                                    <span className="text-red-600 dark:text-red-400 font-medium">
                                        {result.errors} errors
                                    </span>
                                )}
                            </div>
                        </div>

                        {result.rows.length > 0 && (
                            <ul className="divide-y divide-border text-sm">
                                {result.rows.map((row) => (
                                    <li
                                        key={row.row}
                                        className="flex items-start gap-3 px-6 py-3"
                                    >
                                        <span className="mt-0.5 shrink-0 text-xs text-muted-foreground w-12">
                                            Row {row.row}
                                        </span>
                                        <span className="flex-1 font-medium">
                                            {row.name}
                                        </span>
                                        <span
                                            className={`shrink-0 rounded px-2 py-0.5 text-xs font-medium capitalize ${OUTCOME_STYLES[row.outcome]}`}
                                        >
                                            {row.outcome}
                                        </span>
                                        {row.outcome === 'duplicate' && row.reason && (
                                            <span className="text-xs text-muted-foreground">
                                                {DUPLICATE_REASON[row.reason] ?? row.reason}
                                            </span>
                                        )}
                                        {row.outcome === 'error' && row.errors && (
                                            <span className="text-xs text-muted-foreground">
                                                {Object.values(row.errors).flat().join(' ')}
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}

                        {result.rows.length === 0 && (
                            <p className="px-6 py-4 text-sm text-muted-foreground">
                                No rows were processed.
                            </p>
                        )}
                    </section>
                )}
            </main>
        </>
    );
}

MemberImportPage.layout = (page: React.ReactNode) => (
    <AppLayout
        breadcrumbs={[
            { title: 'Members', href: index.url() },
            { title: 'Import', href: create.url() },
        ]}
    >
        {page}
    </AppLayout>
);

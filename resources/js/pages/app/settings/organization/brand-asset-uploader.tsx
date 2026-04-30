import { Delete02Icon, Image01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useEffect, useMemo, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AnimatedFileUpload from '@/components/ui/file-upload';
import { cn } from '@/lib/utils';

type Props = {
    label: string;
    description?: string;
    accept: string;
    /** Existing asset URL from the server (may be null if none uploaded) */
    currentUrl: string | null;
    /** The pending File (user just selected one but hasn't submitted) */
    file: File | null;
    /** The user toggled "remove" (will clear existing asset on save) */
    remove: boolean;
    onFileChange: (file: File | null) => void;
    onRemoveChange: (remove: boolean) => void;
    error?: string;
    /** Tall preview for cover images vs square for logo/favicon */
    variant?: 'square' | 'wide';
};

export function BrandAssetUploader({
    label,
    description,
    accept,
    currentUrl,
    file,
    remove,
    onFileChange,
    onRemoveChange,
    error,
    variant = 'square',
}: Props) {
    const [localPreview, setLocalPreview] = useState<string | null>(null);

    const previewUrl = useMemo(() => {
        if (file) {
            return localPreview;
        }

        if (remove) {
            return null;
        }

        return currentUrl;
    }, [file, localPreview, remove, currentUrl]);

    useEffect(() => {
        return () => {
            if (localPreview) {
                URL.revokeObjectURL(localPreview);
            }
        };
    }, [localPreview]);

    const hasPreview = previewUrl !== null && previewUrl !== '';

    const handleFilesSelected = (selectedFiles: File[]) => {
        const selected = selectedFiles[0] ?? null;

        if (localPreview) {
            URL.revokeObjectURL(localPreview);
        }

        onFileChange(selected);
        setLocalPreview(selected ? URL.createObjectURL(selected) : null);

        if (selected) {
            onRemoveChange(false);
        }
    };

    const handleRemove = () => {
        if (localPreview) {
            URL.revokeObjectURL(localPreview);
        }

        setLocalPreview(null);
        onFileChange(null);
        onRemoveChange(true);
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* <SettingsFieldLabel
                        help={description}
                        helpLabel={`More information about ${label}`}
                    >
                        {label}
                    </SettingsFieldLabel> */}
                    {file && <Badge variant="secondary">Pending upload</Badge>}
                    {!file && remove && (
                        <Badge variant="outline">Marked for removal</Badge>
                    )}
                </div>

                <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                    {description ??
                        'Keep the mark clean and readable. Transparent PNG, SVG, or high-quality WebP works best across navigation, reports, and exported assets.'}
                </p>
            </div>

            <div className="grid gap-6 border-t border-border/50 pt-5 lg:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] lg:items-start">
                <div className="space-y-4">
                    <div
                        className={cn(
                            'relative isolate overflow-hidden rounded-3xl border border-border/70 bg-gradient-to-br from-background via-background to-muted/40 shadow-sm',
                            variant === 'square'
                                ? 'aspect-square w-full max-w-44'
                                : 'aspect-[4/3] w-full max-w-52',
                        )}
                    >
                        <div className="absolute -top-4 -left-3 size-24 rounded-full bg-primary/10 blur-2xl" />
                        <div className="absolute right-0 bottom-0 size-20 rounded-full bg-muted/80 blur-xl" />
                        <div className="absolute inset-3 rounded-[1.15rem] border border-border/50 bg-background/80" />
                        <div className="relative z-10 flex size-full items-center justify-center p-5">
                            {hasPreview ? (
                                <img
                                    src={previewUrl ?? ''}
                                    alt={`${label} preview`}
                                    className="max-h-full max-w-full object-contain"
                                />
                            ) : (
                                <div className="flex flex-col items-center gap-2 text-center">
                                    <HugeiconsIcon
                                        icon={Image01Icon}
                                        className="size-8 text-muted-foreground/60"
                                        aria-hidden
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        No mark uploaded yet
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2 text-sm">
                        <p className="font-medium tracking-tight text-foreground">
                            Preview
                        </p>
                        {/* <p className="leading-6 text-muted-foreground">
                            This asset appears across the workspace as your
                            primary brand identifier.
                        </p> */}

                        {file && (
                            <p className="text-xs text-muted-foreground">
                                Selected: {file.name} &middot;{' '}
                                {formatBytes(file.size)}
                            </p>
                        )}

                        {!file && remove && (
                            <p className="text-xs text-muted-foreground">
                                The current file will be removed when you save
                                changes.
                            </p>
                        )}
                    </div>

                    {hasPreview && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemove}
                            className="h-auto w-fit px-0 text-destructive hover:bg-transparent hover:text-destructive"
                        >
                            <HugeiconsIcon
                                icon={Delete02Icon}
                                className="mr-2 size-3.5"
                                aria-hidden
                            />
                            Remove {label.toLowerCase()}
                        </Button>
                    )}
                </div>

                <div className="space-y-4 pt-1">
                    <AnimatedFileUpload
                        accept={accept}
                        multiple={false}
                        maxSize={2 * 1024 * 1024}
                        files={file ? [file] : []}
                        hideFileList
                        onFilesSelected={handleFilesSelected}
                        idleLabel={
                            hasPreview
                                ? `Drop a new ${label.toLowerCase()} to replace or click to browse`
                                : `Drag and drop your ${label.toLowerCase()} or click to browse`
                        }
                        dragLabel="Drop image file here"
                        helperText="PNG, JPG, WebP, or SVG • Max 2 MB"
                        dropzoneClassName="min-h-56 items-start justify-start rounded-3xl border-border/65 bg-gradient-to-br from-background via-background to-muted/35 px-6 py-7 text-left shadow-none"
                    />

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                        <span>Best on transparent background</span>
                        <span>Optimized for header, sidebar, and exports</span>
                        <span>Upload takes effect after save</span>
                    </div>

                    {error && (
                        <p className="text-xs text-destructive">{error}</p>
                    )}
                </div>
            </div>
        </div>
    );
}

function formatBytes(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${Math.round(bytes / 1024)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

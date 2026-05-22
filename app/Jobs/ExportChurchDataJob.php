<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Mail\ExportReadyMail;
use App\Models\Church;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Illuminate\Support\Stringable;
use Throwable;
use ZipArchive;

class ExportChurchDataJob implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public int $tries = 3;

    /** @var list<int> */
    public array $backoff = [60, 300, 900];

    public int $timeout = 120;

    public function __construct(
        public string $churchId,
        public string $requestedByUserId,
        public ?string $exportId = null,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $church = Church::query()->find($this->churchId);
        $requestedByUser = User::query()->find($this->requestedByUserId);

        if ($church === null) {
            Log::warning('Skipped church export because the church record no longer exists.', [
                'church_id' => $this->churchId,
                'requested_by' => $this->requestedByUserId,
            ]);

            return;
        }

        $disk = Storage::disk('local');

        $exportId = $this->exportId ?? (string) Str::uuid();
        $basePath = self::basePath($this->churchId, $exportId);

        $disk->makeDirectory($basePath);

        $tables = ['members', 'families', 'groups', 'services', 'attendance'];

        $csvFiles = [];

        foreach ($tables as $table) {
            if (! Schema::hasTable($table)) {
                continue;
            }

            $csvFiles[] = $this->exportTableToCsv($table, $basePath);
        }

        $zipRelativePath = self::zipRelativePath($this->churchId, $exportId);
        $zipAbsolutePath = $disk->path($zipRelativePath);

        $zip = new ZipArchive;
        $result = $zip->open($zipAbsolutePath, ZipArchive::CREATE | ZipArchive::OVERWRITE);

        if ($result !== true) {
            Log::error('Failed to create church export zip archive.', [
                'church_id' => $this->churchId,
                'requested_by' => $this->requestedByUserId,
                'zip_result' => $result,
            ]);

            return;
        }

        foreach ($csvFiles as $csvRelativePath) {
            $zip->addFile(
                $disk->path($csvRelativePath),
                basename($csvRelativePath),
            );
        }

        $zip->close();

        Log::info('Church data export generated.', [
            'church_id' => $this->churchId,
            'requested_by' => $this->requestedByUserId,
            'zip_path' => $zipRelativePath,
        ]);

        if ($requestedByUser === null || blank($requestedByUser->email)) {
            Log::warning('Church export completed, but no deliverable recipient was found.', [
                'church_id' => $this->churchId,
                'requested_by' => $this->requestedByUserId,
                'zip_path' => $zipRelativePath,
            ]);

            return;
        }

        $downloadUrl = URL::temporarySignedRoute(
            'settings.danger.exports.download',
            now()->addDay(),
            [
                'exportId' => $exportId,
                'church' => $church->id,
                'user' => $requestedByUser->id,
            ],
        );

        Mail::to($requestedByUser->email)->send(new ExportReadyMail([
            'subject' => sprintf('%s export is ready', $church->name),
            'preview_text' => 'Your church data export has been prepared and is ready to download.',
            'church_name' => $church->name,
            'requested_by_name' => $requestedByUser->name,
            'download_url' => $downloadUrl,
            'expires_at_human' => now()->addDay()->toDayDateTimeString(),
        ]));
    }

    public function failed(Throwable $exception): void
    {
        Log::error('Church data export job failed.', [
            'church_id' => $this->churchId,
            'requested_by' => $this->requestedByUserId,
            'export_id' => $this->exportId,
            'exception' => $exception->getMessage(),
        ]);
    }

    public static function basePath(string $churchId, string $exportId): string
    {
        return sprintf('exports/%s/%s', $churchId, $exportId);
    }

    public static function zipRelativePath(string $churchId, string $exportId): string
    {
        return sprintf('%s/church-export.zip', self::basePath($churchId, $exportId));
    }

    public static function downloadFilename(string $churchName): string
    {
        $slug = Str::of($churchName)
            ->slug('-')
            ->whenEmpty(fn (): Stringable => Str::of('church'));

        return sprintf('%s-export.zip', $slug);
    }

    private function exportTableToCsv(string $table, string $basePath): string
    {
        $disk = Storage::disk('local');
        $columns = Schema::getColumnListing($table);
        $csvRelativePath = sprintf('%s/%s.csv', $basePath, $table);
        $csvAbsolutePath = $disk->path($csvRelativePath);

        $rows = DB::table($table)
            ->where('church_id', $this->churchId)
            ->orderBy('id')
            ->get($columns)
            ->map(static fn ($row): array => (array) $row)
            ->all();

        $handle = fopen($csvAbsolutePath, 'wb');

        if ($handle === false) {
            return $csvRelativePath;
        }

        fputcsv($handle, $columns, escape: '\\');

        foreach ($rows as $row) {
            fputcsv($handle, array_map(
                static fn (string $column): mixed => $row[$column] ?? null,
                $columns,
            ),
                escape: '\\');
        }

        fclose($handle);

        return $csvRelativePath;
    }
}

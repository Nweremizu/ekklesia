<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use ZipArchive;

class ExportChurchDataJob implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public int $tries = 3;

    public int $timeout = 120;

    /**
     * @param  string  $churchId
     * @param  string  $requestedByUserId
     */
    public function __construct(
        public string $churchId,
        public string $requestedByUserId,
    ) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        $disk = Storage::disk('local');

        $exportUuid = (string) Str::uuid();
        $basePath = sprintf('exports/%s/%s', $this->churchId, $exportUuid);

        $disk->makeDirectory($basePath);

        $tables = ['members', 'families', 'groups', 'services', 'attendance'];

        $csvFiles = [];

        foreach ($tables as $table) {
            if (! Schema::hasTable($table)) {
                continue;
            }

            $csvFiles[] = $this->exportTableToCsv($table, $basePath);
        }

        $zipRelativePath = sprintf('%s/church-export.zip', $basePath);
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
            ->map(static fn($row): array => (array) $row)
            ->all();

        $handle = fopen($csvAbsolutePath, 'wb');

        if ($handle === false) {
            return $csvRelativePath;
        }

        fputcsv($handle, $columns);

        foreach ($rows as $row) {
            fputcsv($handle, array_map(
                static fn(string $column): mixed => $row[$column] ?? null,
                $columns,
            ));
        }

        fclose($handle);

        return $csvRelativePath;
    }
}

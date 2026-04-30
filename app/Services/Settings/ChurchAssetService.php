<?php

declare(strict_types=1);

namespace App\Services\Settings;

use App\Models\Church;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class ChurchAssetService
{
    /**
     * Store an uploaded asset on the public disk and return the relative path
     * (e.g. `church-assets/{church_id}/{kind}/{uuid}.png`).
     */
    public function store(UploadedFile $file, Church $church, string $kind): string
    {
        $extension = strtolower($file->getClientOriginalExtension() ?: $file->extension());
        $filename = sprintf('%s.%s', Str::uuid()->toString(), $extension);
        $directory = sprintf('church-assets/%s/%s', $church->getKey(), $kind);

        return $file->storeAs($directory, $filename, 'public');
    }

    /**
     * Delete a previously stored asset from the public disk. Safe to call with null.
     */
    public function delete(?string $path): void
    {
        if ($path === null || $path === '') {
            return;
        }

        Storage::disk('public')->delete($path);
    }
}

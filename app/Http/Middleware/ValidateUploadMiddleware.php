<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Symfony\Component\HttpFoundation\Response;

class ValidateUploadMiddleware
{
    /**
     * Allowed mime types - adjust as needed for CSV/XLSX/images
     *
     * @var string[]
     */
    protected array $allowed = [
        'text/csv',
        'text/plain',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'image/jpeg',
        'image/png',
    ];

    public function handle(Request $request, Closure $next)
    {
        /** @var UploadedFile|null $file */
        $file = $request->file('file');

        if ($file instanceof UploadedFile) {
            if (! in_array($file->getMimeType(), $this->allowed, true)) {
                return response('Unsupported file type', Response::HTTP_UNSUPPORTED_MEDIA_TYPE);
            }

            // 10 MB limit
            if ($file->getSize() > 10 * 1024 * 1024) {
                return response('File too large', Response::HTTP_REQUEST_ENTITY_TOO_LARGE);
            }
        }

        return $next($request);
    }
}

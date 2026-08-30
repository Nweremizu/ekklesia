<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreMemberImportRequest;
use App\Models\Member;
use App\Permissions\Permission;
use App\Services\Members\MemberImportService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MemberImportController extends Controller
{
    public function __construct(private readonly MemberImportService $importService) {}

    public function create(Request $request): Response
    {
        Gate::authorize('create', Member::class);

        return Inertia::render('app/members/import', [
            'result' => $request->session()->get('import_result'),
            'can' => [
                'import' => $request->user()?->hasPermission(Permission::MEMBERS_CREATE) ?? false,
            ],
            'maxRows' => MemberImportService::MAX_ROWS,
        ]);
    }

    public function store(StoreMemberImportRequest $request): RedirectResponse
    {
        $file = $request->file('file');
        $path = $file->getRealPath();

        $result = $this->importService->import($path, $request->user());

        $message = sprintf(
            'Import complete: %d imported, %d skipped (duplicates), %d errors.',
            $result['imported'],
            $result['skipped'],
            $result['errors'],
        );

        return to_route('members.import.create')
            ->with('success', $message)
            ->with('import_result', $result);
    }
}

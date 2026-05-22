<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\StoreBulkInvitationRequest;
use App\Services\Team\BulkInvitationService;
use Illuminate\Http\JsonResponse;

class BulkInvitationController extends Controller
{
    public function __construct(
        private readonly BulkInvitationService $bulkInvitationService,
    ) {}

    public function store(StoreBulkInvitationRequest $request): JsonResponse
    {
        $result = $this->bulkInvitationService->store(
            $request->user(),
            $request->validated(),
        );

        return response()->json($result);
    }
}

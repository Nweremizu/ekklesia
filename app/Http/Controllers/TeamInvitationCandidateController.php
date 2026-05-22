<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\SearchInviteCandidatesRequest;
use App\Services\Team\InviteCandidatesQuery;
use Illuminate\Http\JsonResponse;

class TeamInvitationCandidateController extends Controller
{
    public function __construct(
        private readonly InviteCandidatesQuery $inviteCandidatesQuery,
    ) {}

    public function index(SearchInviteCandidatesRequest $request): JsonResponse
    {
        $churchId = $request->user()?->church_id;

        if (! is_string($churchId) || $churchId === '') {
            abort(403);
        }

        $query = $request->string('query')->toString();
        $limit = (int) $request->integer('limit', 20);
        $results = $this->inviteCandidatesQuery->search($churchId, $query, $limit);

        return response()->json([
            'data' => $results->all(),
            'meta' => [
                'query' => $query,
                'count' => $results->count(),
                'max_results' => $limit,
                'min_query_length' => 2,
            ],
        ]);
    }
}

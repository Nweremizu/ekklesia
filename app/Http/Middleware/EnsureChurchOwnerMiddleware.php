<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureChurchOwnerMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Ensure the user is the church owner
        if (! $user || ! $user->isChurchOwner()) {
            abort(403, 'Only the church owner can perform this action.');
        }

        return $next($request);
    }
}

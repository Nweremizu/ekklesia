<?php

namespace App\Http\Middleware;

use Closure;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Http\Request;

class EnsureBelongsToChurchMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        // Get the authenticated user
        $user = $request->user();


        if (! $user || ! $user->church_id) {
            return redirect()->route('onboarding.church')
                ->withErrors(['church' => 'You must belong to a church to continue.']);
        }

        return $next($request);
    }
}

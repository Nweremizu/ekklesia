<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Cache\RateLimiter;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class RateLimitImportsMiddleware
{
    public function handle(Request $request, Closure $next)
    {
        // Basic import rate limiting using the cache-based RateLimiter.
        // Keyed by authenticated user id where available, otherwise by IP.
        $limiter = app(RateLimiter::class);

        $identifier = $request->user()?->id ? 'imports:user:'.$request->user()->id : 'imports:ip:'.Str::slug($request->ip());

        $maxAttempts = 5; // 5 import attempts
        $decaySeconds = 60; // per minute

        if ($limiter->tooManyAttempts($identifier, $maxAttempts)) {
            $retryAfter = $limiter->availableIn($identifier);

            return response()->json([
                'message' => 'Too many import attempts. Try again later.',
            ], HttpResponse::HTTP_TOO_MANY_REQUESTS)
                ->header('Retry-After', (string) $retryAfter);
        }

        $limiter->hit($identifier, $decaySeconds);

        return $next($request);
    }
}

<?php

declare(strict_types=1);

use App\Http\Middleware\EnsureBelongsToChurchMiddleware;
use App\Http\Middleware\EnsureChurchOwnerMiddleware;
use App\Http\Middleware\EnsureUserIsActiveMiddleware;
use App\Http\Middleware\HandleAppearanceMiddleware;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RateLimitImportsMiddleware;
use App\Http\Middleware\RequirePermissionMiddleware;
use App\Http\Middleware\SecurityHeadersMiddleware;
use App\Http\Middleware\ValidateUploadMiddleware;
use App\Jobs\ForceDeleteChurchJob;
use App\Models\Invitation;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withSchedule(function (Schedule $schedule): void {
        $schedule->job(new ForceDeleteChurchJob)
            ->name('churches:force-delete')
            ->dailyAt('02:00')
            ->withoutOverlapping()
            ->onOneServer();

        $schedule->command('model:prune', ['--model' => [Invitation::class]])
            ->name('invitations:prune-expired')
            ->dailyAt('03:00')
            ->withoutOverlapping()
            ->onOneServer();
    })
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->trustProxies(at: '*', headers: Request::HEADER_X_FORWARDED_FOR |
            Request::HEADER_X_FORWARDED_HOST |
            Request::HEADER_X_FORWARDED_PORT |
            Request::HEADER_X_FORWARDED_PROTO |
            Request::HEADER_X_FORWARDED_AWS_ELB);

        $middleware->encryptCookies(except: ['appearance']);
        $middleware->web(append: [
            SecurityHeadersMiddleware::class,
            HandleAppearanceMiddleware::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'active' => EnsureUserIsActiveMiddleware::class,
            'has.church' => EnsureBelongsToChurchMiddleware::class,
            'church.owner' => EnsureChurchOwnerMiddleware::class,
            'permission' => RequirePermissionMiddleware::class,
            'validate.upload' => ValidateUploadMiddleware::class,
            'rate.imports' => RateLimitImportsMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();

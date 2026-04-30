<?php

declare(strict_types=1);

use App\Http\Middleware\EnsureBelongsToChurchMiddleware;
use App\Http\Middleware\EnsureChurchOwnerMiddleware;
use App\Http\Middleware\EnsureUserIsActiveMiddleware;
use App\Http\Middleware\HandleAppearanceMiddleware;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RequirePermissionMiddleware;
use App\Jobs\ForceDeleteChurchJob;
use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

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
    })
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance']);
        $middleware->web(append: [
            HandleAppearanceMiddleware::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'active' => EnsureUserIsActiveMiddleware::class,
            'has.church' => EnsureBelongsToChurchMiddleware::class,
            'church.owner' => EnsureChurchOwnerMiddleware::class,
            'permission' => RequirePermissionMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();

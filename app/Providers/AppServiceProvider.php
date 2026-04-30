<?php

declare(strict_types=1);

namespace App\Providers;

use App\Models\Attendance;
use App\Models\Church;
use App\Models\Family;
use App\Models\Group;
use App\Models\Member;
use App\Models\Service;
use App\Policies\AttendancePolicy;
use App\Policies\ChurchPolicy;
use App\Policies\FamilyPolicy;
use App\Policies\GroupPolicy;
use App\Policies\MemberPolicy;
use App\Policies\ServicePolicy;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;
use Override;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    #[Override]
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );
        Gate::policy(Attendance::class, AttendancePolicy::class);
        Gate::policy(Church::class, ChurchPolicy::class);
        Gate::policy(Family::class, FamilyPolicy::class);
        Gate::policy(Group::class, GroupPolicy::class);
        Gate::policy(Member::class, MemberPolicy::class);
        Gate::policy(Service::class, ServicePolicy::class);

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}

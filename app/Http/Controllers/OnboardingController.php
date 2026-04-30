<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Onboarding\StoreOnboardingChurchRequest;
use App\Models\Church;
use App\Permissions\DefaultRoles;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    /**
     * Show the post-registration step that routes users to the right next screen.
     *
     * - Users who already belong to a church continue to the dashboard.
     * - Users without a church proceed to church setup.
     */
    public function postRegistration(Request $request): Response
    {
        $user = $request->user();

        $nextRoute = $user && $user->church_id ? 'dashboard' : 'onboarding.church';

        return Inertia::render('onboarding/post-registration', [
            'hasChurch' => (bool) ($user?->church_id),
            'nextUrl' => route($nextRoute, absolute: false),
        ]);
    }

    /**
     * Show church onboarding form only for users who do not yet belong to a church.
     * Existing church users are redirected to dashboard.
     */
    public function church(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user && $user->church_id) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('onboarding/church');
    }

    /**
     * Create a church for the authenticated user and assign ownership/admin context.
     *
     * Steps:
     * 1) Build a unique slug from church name.
     * 2) Create church record with defaults.
     * 3) Resolve seeded Admin role and assign it to the user.
     * 4) Mark user active and linked to the new church.
     *
     * Wrapped in a transaction so church + user updates succeed/fail together.
     */
    public function storeChurch(StoreOnboardingChurchRequest $request): RedirectResponse
    {
        $user = $request->user();

        if (! $user) {
            abort(403);
        }

        $validated = $request->validated();

        DB::transaction(function () use ($validated, $user): void {
            // Start with a human-readable slug, then suffix incrementally if taken.
            $baseSlug = Str::slug((string) $validated['name']);
            $slug = $baseSlug;
            $counter = 2;

            while (Church::query()->where('slug', $slug)->exists()) {
                $slug = sprintf('%s-%d', $baseSlug, $counter);
                $counter++;
            }

            $church = Church::create([
                'owner_id' => $user->id,
                'name' => (string) $validated['name'],
                'slug' => $slug,
                'email' => $validated['email'] ?? null,
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'country' => $validated['country'] ?? null,
                'state' => $validated['state'] ?? null,
                'city' => $validated['city'] ?? null,
                'timezone' => 'UTC',
                'currency' => 'NGN',
                'status' => 'trial',
            ]);

            // ChurchObserver::created() seeds system roles (including Admin/Staff).
            // Owner semantics are separate from role checks via User::isChurchOwner().
            $church->refresh();
            $adminRole = $church->roles()->where('name', DefaultRoles::ADMIN)->firstOrFail();

            // Attach user to this church and give Admin role for immediate access.
            $user->forceFill([
                'church_id' => $church->id,
                'role_id' => $adminRole->id,
                'status' => 'active',
            ])->save();
        });

        return redirect()->route('dashboard');
    }
}

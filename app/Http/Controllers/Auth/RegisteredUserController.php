<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\Invitation;
use App\Models\Member;
use App\Models\Role;
use App\Models\User;
use Exception;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    /**
     * Show the public registration page.
     */
    public function show(): Response
    {
        return Inertia::render('auth/register');
    }

    /**
     * Create a new user account.
     *
     * Flow:
     * 1) If no invitation token is provided, create a standalone pending user.
     * 2) If an invitation token exists, validate and create a church-scoped invited user.
     * 3) Fire Laravel's Registered event and sign the user in.
     */
    public function store(RegisterRequest $request): RedirectResponse
    {
        // Wrap registration in a transaction so user creation + invitation acceptance stay consistent.
        $user = DB::transaction(function () use ($request): User {
            if (! $request->filled('invitation_token')) {
                return $this->registerWithoutInvitation($request);
            }

            return $this->registerViaInvitation($request);
        });

        event(new Registered($user));
        Auth::login($user);

        if (! $user->hasVerifiedEmail()) {
            try {
                $user->sendEmailVerificationNotification();
            } catch (Exception) {
                // Silently fail on email sending - user can resend from verification page
            }
        }

        return redirect()->route('onboarding.post-registration');
    }

    /**
     * Register a user without a church invitation.
     *
     * User remains in PENDING status until any downstream onboarding/approval flow completes.
     */
    private function registerWithoutInvitation(RegisterRequest $request)
    {
        return User::create([
            'name' => $request->string('name')->toString(),
            'email' => $request->string('email')->toString(),
            'password' => $request->string('password')->toString(),
            'status' => UserStatus::PENDING,
        ]);
    }

    /**
     * Register a user using an invitation token.
     *
     * Validates:
     * - token exists
     * - invitation has not been accepted
     * - invitation has not expired
     * - invited email matches submitted email
     *
     * Then:
     * - resolves the best role (invited role -> church default invite role -> fallback Member role)
     * - creates the user under the church
     * - marks invitation as accepted
     * - links an existing member record by email when possible
     */
    private function registerViaInvitation(RegisterRequest $request)
    {
        $invitation = Invitation::query()
            ->where('token', $request->string('invitation_token')->toString())
            ->whereNull('accepted_at')
            ->where(function ($query) {
                $query->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->first();

        if (! $invitation) {
            throw ValidationException::withMessages([
                'invitation_token' => 'Invalid or expired invitation token.',
            ]);
        }

        // Prevent token reuse with a different email than the one invited.
        if (strtolower((string) $invitation->email) !== strtolower($request->string('email')->toString())) {
            throw ValidationException::withMessages([
                'invitation_token' => 'This invitation link does not match the provided email address.',
            ]);
        }

        // Church-level default role configured in settings (optional).
        $defaultInviteRoleId = $invitation->church?->setting?->default_invite_role_id;

        // Resolve church default role if configured and valid.
        $defaultInviteRole = $defaultInviteRoleId
            ? Role::query()
                ->where('church_id', $invitation->church_id)
                ->whereKey($defaultInviteRoleId)
                ->first()
            : null;

        // Resolve explicit role from invitation if present.
        $invitedRole = $invitation->role_id
            ? Role::query()
                ->where('church_id', $invitation->church_id)
                ->whereKey($invitation->role_id)
                ->first()
            : null;

        // Guaranteed fallback role so invited registrations never fail due to missing role config.
        $memberRole = Role::query()->firstOrCreate(
            [
                'church_id' => $invitation->church_id,
                'name' => 'Member',
            ],
            [
                'description' => 'Default member role',
                'is_system' => true,
                'permissions' => [],
            ]
        );

        // Priority: explicit invitation role > church default invite role > fallback Member role.
        $assignedRole = $invitedRole ?? $defaultInviteRole ?? $memberRole;

        $user = User::create([
            'name' => $request->string('name')->toString(),
            'email' => $request->string('email')->toString(),
            'password' => $request->string('password')->toString(),
            'church_id' => $invitation->church_id,
            'role_id' => $assignedRole->id,
            'invited_by' => $invitation->invited_by,
            'status' => UserStatus::PENDING,
        ]);

        // Mark invitation as consumed by this user.
        $invitation->forceFill([
            'accepted_at' => now(),
            'accepted_by' => $user->id,
        ])->save();

        // If a pre-existing member profile exists for same church/email, attach it to this user.
        $this->linkMemberAccountIfEligible($user, $invitation->church_id);

        return $user;
    }

    /**
     * Attach a member record to this user when:
     * - member belongs to the same church
     * - member has no linked user yet
     * - member email matches the user email
     */
    private function linkMemberAccountIfEligible(User $user, string $churchId): void
    {
        $member = Member::query()
            ->where('church_id', $churchId)
            ->whereNull('user_id')
            ->where('email', $user->email)
            ->first();

        if (! $member) {
            return;
        }

        $member->forceFill([
            'user_id' => $user->id,
        ])->save();
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\UserStatus;
use App\Http\Requests\UpdateTeamUserRoleRequest;
use App\Models\Invitation;
use App\Models\Member;
use App\Models\Role;
use App\Models\User;
use App\Permissions\Permission;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class TeamController extends Controller
{
    public function index(Request $request): Response
    {
        $actor = $request->user();

        if (! $actor || ! $actor->church || ! $this->canAccessTeam($actor)) {
            abort(403);
        }

        $church = $actor->church;
        $setting = $church->setting()->firstOrCreate([]);

        $roles = Role::query()
            ->where('church_id', $church->id)
            ->orderByDesc('is_system')
            ->orderBy('name')
            ->get(['id', 'name']);

        $lastActivityByUserId = Schema::hasTable('sessions')
            ? DB::table('sessions')
                ->whereNotNull('user_id')
                ->select('user_id', DB::raw('MAX(last_activity) as last_activity'))
                ->groupBy('user_id')
                ->pluck('last_activity', 'user_id')
            : collect();

        $users = User::query()
            ->where('church_id', $church->id)
            ->with('role:id,name')
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'email',
                'status',
                'role_id',
                'updated_at',
            ]);

        $pendingInvitations = Invitation::query()
            ->where('church_id', $church->id)
            ->whereNull('accepted_at')
            ->where(function ($query): void {
                $query->whereNull('expires_at')
                    ->orWhere('expires_at', '>', now());
            })
            ->with(['inviter:id,name', 'role:id,name'])
            ->orderByDesc('created_at')
            ->get([
                'id',
                'email',
                'token',
                'invited_by',
                'role_id',
                'note',
                'expires_at',
                'created_at',
            ]);

        $blockedInviteEmails = $users
            ->pluck('email')
            ->merge($pendingInvitations->pluck('email'))
            ->filter()
            ->map(fn (string $email): string => mb_strtolower(trim($email)))
            ->values()
            ->all();

        $memberInviteOptions = Member::query()
            ->whereNull('user_id')
            ->whereNotNull('email')
            ->where('email', '!=', '')
            ->orderBy('first_name')
            ->orderBy('last_name')
            ->get([
                'id',
                'first_name',
                'last_name',
                'email',
            ])
            ->map(function (Member $member): array {
                $email = mb_strtolower(trim((string) $member->email));
                $fullName = trim($member->first_name.' '.$member->last_name);

                return [
                    'id' => $member->id,
                    'name' => $fullName !== '' ? $fullName : $email,
                    'email' => $email,
                ];
            })
            ->reject(fn (array $member): bool => in_array($member['email'], $blockedInviteEmails, true))
            ->unique('email')
            ->values();

        return Inertia::render('app/team', [
            'users' => $users->map(function (User $teamUser) use ($lastActivityByUserId, $church): array {
                $lastActivity = $lastActivityByUserId->get((string) $teamUser->id);
                $lastActiveAt = is_numeric($lastActivity)
                    ? now()->setTimestamp((int) $lastActivity)->toIso8601String()
                    : $teamUser->updated_at?->toIso8601String();

                return [
                    'id' => $teamUser->id,
                    'name' => $teamUser->name,
                    'email' => $teamUser->email,
                    'status' => $teamUser->status,
                    'is_owner' => $teamUser->id === $church->owner_id,
                    'role' => $teamUser->role ? [
                        'id' => $teamUser->role->id,
                        'name' => $teamUser->role->name,
                    ] : null,
                    'last_active_at' => $lastActiveAt,
                ];
            })->values(),
            'pendingInvitations' => $pendingInvitations->map(fn (Invitation $invitation): array => [
                'id' => $invitation->id,
                'email' => $invitation->email,
                'token' => $invitation->token,
                'expires_at' => $invitation->expires_at?->toIso8601String(),
                'created_at' => $invitation->created_at?->toIso8601String(),
                'note' => $invitation->note,
                'role' => $invitation->role ? [
                    'id' => $invitation->role->id,
                    'name' => $invitation->role->name,
                ] : null,
                'inviter_name' => $invitation->inviter?->name,
            ])->values(),
            'roleOptions' => $roles->map(fn (Role $role): array => [
                'id' => $role->id,
                'name' => $role->name,
            ])->values(),
            'memberInviteOptions' => $memberInviteOptions,
            'defaultInviteRoleId' => $setting->default_invite_role_id,
            'currentUserId' => $actor->id,
            'can' => [
                'invite' => $actor->hasPermission(Permission::USERS_INVITE),
                'update' => $actor->hasPermission(Permission::USERS_UPDATE),
                'deactivate' => $actor->hasPermission(Permission::USERS_UPDATE),
                'resend' => $actor->hasPermission(Permission::USERS_INVITE),
            ],
        ]);
    }

    public function updateRole(UpdateTeamUserRoleRequest $request, User $user): RedirectResponse
    {
        $actor = $request->user();

        if (! $actor || $user->church_id !== $actor->church_id) {
            abort(404);
        }

        if ($user->isChurchOwner()) {
            throw ValidationException::withMessages([
                'role_id' => 'The church owner role cannot be changed from the Team page.',
            ]);
        }

        $validated = $request->validated();

        $user->forceFill([
            'role_id' => $validated['role_id'],
        ])->save();

        return back()->with('success', 'Team member role updated.');
    }

    public function deactivate(Request $request, User $user): RedirectResponse
    {
        $actor = $request->user();

        if (! $actor || $user->church_id !== $actor->church_id) {
            abort(404);
        }

        if ($user->isChurchOwner()) {
            throw ValidationException::withMessages([
                'user' => 'The church owner account cannot be deactivated.',
            ]);
        }

        if ($actor->id === $user->id) {
            throw ValidationException::withMessages([
                'user' => 'You cannot deactivate your own account.',
            ]);
        }

        $user->forceFill([
            'status' => UserStatus::DISABLED->value,
        ])->save();

        return back()->with('success', 'Team member deactivated.');
    }

    private function canAccessTeam(User $user): bool
    {
        if ($user->hasPermission(Permission::USERS_VIEW)) {
            return true;
        }
        if ($user->hasPermission(Permission::USERS_INVITE)) {
            return true;
        }
        if ($user->hasPermission(Permission::USERS_UPDATE)) {
            return true;
        }

        return $user->hasPermission(Permission::USERS_DELETE);
    }
}

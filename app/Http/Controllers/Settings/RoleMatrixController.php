<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\StoreCustomRoleRequest;
use App\Http\Requests\Settings\UpdateRoleMatrixRequest;
use App\Models\Role;
use App\Permissions\DefaultRoles;
use App\Permissions\Permission;
use App\Permissions\PermissionGroup;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class RoleMatrixController extends Controller
{
    public function edit(Request $request): Response
    {
        $church = $request->user()->church;
        Gate::authorize('view', $church);

        $roles = Role::where('church_id', $church->id)
            ->orderBy('is_system', 'desc')
            ->orderBy('name')
            ->get(['id', 'name', 'description', 'is_system', 'permissions']);

        $groups = array_map(fn (PermissionGroup $g) => [
            'key' => $g->value,
            'label' => $g->label(),
            'permissions' => array_map(fn (Permission $p) => [
                'value' => $p->value,
                'label' => $p->label(),
            ], $g->permissions()),
        ], PermissionGroup::cases());

        $setting = $church->setting()->firstOrCreate([]);

        return Inertia::render('app/settings/roles/edit', [
            'roles' => $roles,
            'permissionGroups' => $groups,
            'roleOptions' => $roles->map(fn (Role $role): array => [
                'id' => $role->id,
                'name' => $role->name,
            ])->values(),
            'invitation' => [
                'invitation_expiry_days' => $setting->invitation_expiry_days,
                'default_invite_role_id' => $setting->default_invite_role_id,
                'two_person_rule_enabled' => $setting->two_person_rule_enabled,
            ],
        ]);
    }

    public function update(UpdateRoleMatrixRequest $request): RedirectResponse
    {
        $church = $request->user()->church;
        Gate::authorize('update', $church);

        $validated = $request->validated();

        $rolesPayload = collect($validated['roles'])
            ->keyBy('id');

        DB::transaction(function () use ($church, $rolesPayload) {
            if ($rolesPayload->isNotEmpty()) {
                $roles = Role::query()
                    ->where('church_id', $church->id)
                    ->whereIn('id', $rolesPayload->keys()->all())
                    ->get();

                foreach ($roles as $role) {
                    if ($role->name === DefaultRoles::ADMIN) {
                        $role->update(['permissions' => [Permission::SUPER]]);

                        continue;
                    }

                    /** @var array{permissions?: array<int, string>} $roleInput */
                    $roleInput = $rolesPayload->get($role->id, []);

                    $permissions = array_values(array_unique(array_filter(
                        $roleInput['permissions'] ?? [],
                        fn (string $permission): bool => $permission !== Permission::SUPER,
                    )));

                    $role->update(['permissions' => $permissions]);
                }
            }

            Role::query()
                ->where('church_id', $church->id)
                ->where('name', DefaultRoles::ADMIN)
                ->update(['permissions' => [Permission::SUPER]]);
        });

        return back()->with('success', 'Roles updated.');
    }

    public function store(StoreCustomRoleRequest $request): RedirectResponse
    {
        $church = $request->user()->church;
        Gate::authorize('update', $church);

        $validated = $request->validated();
        $staffRole = Role::query()
            ->where('church_id', $church->id)
            ->where('name', DefaultRoles::STAFF)
            ->first();

        Role::query()->create([
            'church_id' => $church->id,
            'name' => $validated['name'],
            'is_system' => false,
            'permissions' => array_values(array_unique(
                $staffRole?->permissions ?? DefaultRoles::staffPermissions(),
            )),
        ]);

        return back()->with('success', 'Role created.');
    }

    public function destroy(Request $request, Role $role): RedirectResponse
    {
        $church = $request->user()->church;
        Gate::authorize('update', $church);

        if ($role->church_id !== $church->id) {
            abort(404);
        }

        if ($role->is_system || DefaultRoles::isSystemRoleName($role->name)) {
            throw ValidationException::withMessages([
                'role' => 'System roles cannot be deleted.',
            ]);
        }

        if ($role->users()->exists()) {
            throw ValidationException::withMessages([
                'role' => 'This role is assigned to one or more users. Reassign users before deleting it.',
            ]);
        }

        $role->delete();

        return back()->with('success', 'Role deleted.');
    }
}

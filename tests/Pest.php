<?php

declare(strict_types=1);

use App\Enums\UserStatus;
use App\Models\Attendance;
use App\Models\Church;
use App\Models\Family;
use App\Models\FollowUp;
use App\Models\Group;
use App\Models\Member;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use App\Permissions\DefaultRoles;
use App\Permissions\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Tests\TestCase;

/*
|--------------------------------------------------------------------------
| Test Case
|--------------------------------------------------------------------------
|
| The closure you provide to your test functions is always bound to a specific PHPUnit test
| case class. By default, that class is "PHPUnit\Framework\TestCase". Of course, you may
| need to change it using the "pest()" function to bind different classes or traits.
|
*/

pest()->extend(TestCase::class)
 // ->use(RefreshDatabase::class)
    ->in('Feature', 'Browser');

pest()->browser()->timeout(10000);

/*
|--------------------------------------------------------------------------
| Expectations
|--------------------------------------------------------------------------
|
| When you're writing tests, you often need to check that values meet certain conditions. The
| "expect()" function gives you access to a set of "expectations" methods that you can use
| to assert different things. Of course, you may extend the Expectation API at any time.
|
*/

expect()->extend('toBeOne', fn () => $this->toBe(1));

/*
|--------------------------------------------------------------------------
| Functions
|--------------------------------------------------------------------------
|
| While Pest is very powerful out-of-the-box, you may have some testing code specific to your
| project that you don't want to repeat in every file. Here you can also expose helpers as
| global functions to help you to reduce the number of lines of code in your test files.
|
*/

function something(): void
{
    // ..
}

function createChurchUser(array $attributes = [], ?Church $church = null): User
{
    $user = User::factory()->create([
        'status' => UserStatus::ACTIVE->value,
        'email_verified_at' => now(),
        ...$attributes,
    ]);

    $church ??= Church::factory()->create([
        'owner_id' => $user->id,
    ]);

    $adminRole = $church->roles()
        ->where('name', DefaultRoles::ADMIN)
        ->firstOrFail();

    $user->forceFill([
        'church_id' => $church->id,
        'role_id' => $adminRole->id,
    ])->save();

    return $user->fresh();
}

/**
 * @param  array<int, Permission|string>  $permissions
 * @param  array<string, mixed>  $attributes
 */
function createChurchRoleUser(
    array $permissions = [],
    ?Church $church = null,
    array $attributes = [],
): User {
    $church ??= createChurchUser()->church;

    /** @var list<string> $permissionValues */
    $permissionValues = array_map(
        static fn (Permission|string $permission): string => $permission instanceof Permission
            ? $permission->value
            : $permission,
        $permissions,
    );

    $role = Role::query()->create([
        'church_id' => $church->id,
        'name' => $attributes['role_name'] ?? 'Test Role '.Str::upper(Str::random(4)),
        'description' => 'Test role',
        'is_system' => false,
        'permissions' => $permissionValues,
    ]);

    unset($attributes['role_name']);

    return User::factory()->create([
        'status' => UserStatus::ACTIVE->value,
        'email_verified_at' => now(),
        'church_id' => $church->id,
        'role_id' => $role->id,
        ...$attributes,
    ]);
}

/**
 * @param  array<string, mixed>  $attributes
 */
function createChurchFamily(array $attributes = [], ?Church $church = null): Family
{
    $church ??= createChurchUser()->church;

    return Family::query()->create([
        'church_id' => $church->id,
        'name' => 'Family '.Str::upper(Str::random(4)),
        'head_id' => null,
        ...$attributes,
    ]);
}

/**
 * @param  array<string, mixed>  $attributes
 */
function createChurchMember(array $attributes = [], ?Church $church = null): Member
{
    $church ??= createChurchUser()->church;

    return Member::withoutGlobalScopes()->create([
        'church_id' => $church->id,
        'user_id' => null,
        'family_id' => null,
        'added_by' => null,
        'member_number' => null,
        'first_name' => 'Member',
        'last_name' => Str::upper(Str::random(4)),
        'middle_name' => null,
        'gender' => 'female',
        'date_of_birth' => now()->subYears(30)->toDateString(),
        'marital_status' => 'single',
        'occupation' => 'Engineer',
        'employer' => 'Ekklesia',
        'email' => 'member-'.Str::lower(Str::random(8)).'@example.test',
        'phone' => '080'.str_pad((string) random_int(0, 99999999), 8, '0', STR_PAD_LEFT),
        'address' => '12 Church Street',
        'city' => 'Lagos',
        'state' => 'Lagos',
        'country' => 'Nigeria',
        'membership_status' => 'active',
        'membership_type' => 'full',
        'joined_at' => now()->toDateString(),
        'emergency_contact_name' => 'Emergency Contact',
        'emergency_contact_phone' => '081'.str_pad((string) random_int(0, 99999999), 8, '0', STR_PAD_LEFT),
        'emergency_contact_relationship' => 'Sibling',
        ...$attributes,
    ]);
}

/**
 * @param  array<string, mixed>  $attributes
 */
function createChurchGroup(array $attributes = [], ?Church $church = null): Group
{
    $church ??= createChurchUser()->church;

    return Group::withoutGlobalScopes()->create([
        'church_id' => $church->id,
        'name' => 'Group '.Str::upper(Str::random(4)),
        'type' => 'small_group',
        'description' => null,
        'leader_id' => null,
        'parent_group_id' => null,
        'is_active' => true,
        'meeting_day' => null,
        'meeting_time' => null,
        'meeting_location' => null,
        ...$attributes,
    ]);
}

/**
 * @param  array<string, mixed>  $attributes
 */
function createChurchService(array $attributes = [], ?Church $church = null, ?User $createdBy = null): Service
{
    $church ??= createChurchUser()->church;
    $createdBy ??= createChurchUser(['church_id' => $church->id], $church);

    return Service::withoutGlobalScopes()->create([
        'church_id' => $church->id,
        'name' => 'Service '.Str::upper(Str::random(4)),
        'service_type' => 'Sunday Worship',
        'service_date' => now(),
        'created_by' => $createdBy->id,
        ...$attributes,
    ]);
}

/**
 * @param  array<string, mixed>  $attributes
 */
function createChurchAttendance(
    array $attributes = [],
    ?Church $church = null,
    ?Service $service = null,
    ?Member $member = null,
    ?User $markedBy = null,
): Attendance {
    $church ??= createChurchUser()->church;
    $markedBy ??= createChurchUser(['church_id' => $church->id], $church);
    $service ??= createChurchService(['church_id' => $church->id], $church, $markedBy);
    $member ??= createChurchMember([], $church);

    return Attendance::withoutGlobalScopes()->create([
        'church_id' => $church->id,
        'service_id' => $service->id,
        'member_id' => $member->id,
        'status' => 'present',
        'marked_by' => $markedBy->id,
        ...$attributes,
    ]);
}

/**
 * @param  array<string, mixed>  $attributes
 */
function attachMemberToGroup(Group $group, Member $member, array $attributes = []): void
{
    DB::table('group_member')->insert([
        'id' => (string) Str::uuid(),
        'group_id' => $group->id,
        'member_id' => $member->id,
        'role' => 'member',
        'joined_at' => now()->toDateString(),
        'left_at' => null,
        'created_at' => now(),
        'updated_at' => now(),
        ...$attributes,
    ]);
}

/**
 * @param  array<string, mixed>  $attributes
 */
function createFollowUp(array $attributes = [], ?Member $member = null, ?Church $church = null): FollowUp
{
    $church ??= createChurchUser()->church;
    $member ??= createChurchMember([], $church);

    return FollowUp::withoutGlobalScopes()->create([
        'church_id' => $church->id,
        'member_id' => $member->id,
        'assigned_to' => null,
        'created_by' => null,
        'completed_by' => null,
        'type' => 'phone_call',
        'priority' => 'normal',
        'status' => 'pending',
        'subject' => null,
        'notes' => null,
        'outcome_notes' => null,
        'due_date' => now()->addDays(3)->toDateString(),
        'completed_at' => null,
        'pipeline_stage_at_creation' => 'first_timer',
        ...$attributes,
    ]);
}

function emailVerificationUrlFor(User $user): string
{
    return URL::temporarySignedRoute(
        'verification.verify',
        now()->addMinutes(60),
        [
            'id' => $user->getKey(),
            'hash' => sha1($user->getEmailForVerification()),
        ],
    );
}

function passwordResetTokenFor(User $user): string
{
    return Password::broker()->createToken($user);
}

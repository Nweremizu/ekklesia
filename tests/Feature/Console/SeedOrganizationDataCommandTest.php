<?php

declare(strict_types=1);

use App\Models\Attendance;
use App\Models\Church;
use App\Models\Family;
use App\Models\Group;
use App\Models\Invitation;
use App\Models\Member;
use App\Models\MemberNote;
use App\Models\Service;
use App\Models\User;
use App\Permissions\DefaultRoles;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

test('organization data command seeds a coherent organization dataset', function () {
    $this->artisan('app:seed-organization-data', [
        '--church-name' => 'Lagos Community Church',
        '--owner-name' => 'Ayo Admin',
        '--owner-email' => 'ayo.admin@example.test',
        '--owner-password' => 'secret-pass',
        '--staff' => 3,
        '--families' => 6,
        '--members' => 18,
        '--groups' => 4,
        '--services' => 5,
        '--notes' => 7,
        '--invitations' => 2,
        '--seed' => 12345,
    ])
        ->assertSuccessful()
        ->expectsOutputToContain('Organization dataset created successfully.')
        ->expectsOutputToContain('Owner email: ayo.admin@example.test')
        ->expectsOutputToContain('Owner password: secret-pass');

    $church = Church::withoutGlobalScopes()->firstOrFail();
    $owner = User::query()->where('email', 'ayo.admin@example.test')->firstOrFail();

    expect($church->name)->toBe('Lagos Community Church')
        ->and($church->owner_id)->toBe($owner->id)
        ->and($owner->church_id)->toBe($church->id)
        ->and($owner->role?->name)->toBe(DefaultRoles::ADMIN)
        ->and(Family::withoutGlobalScopes()->count())->toBe(6)
        ->and(Member::withoutGlobalScopes()->count())->toBe(18)
        ->and(Group::withoutGlobalScopes()->count())->toBe(4)
        ->and(Service::withoutGlobalScopes()->count())->toBe(5)
        ->and(Invitation::withoutGlobalScopes()->count())->toBe(2)
        ->and(MemberNote::withoutGlobalScopes()->count())->toBe(7)
        ->and(Attendance::withoutGlobalScopes()->count())->toBeGreaterThan(0)
        ->and(
            Family::withoutGlobalScopes()
                ->whereNotNull('head_id')
                ->count(),
        )->toBeGreaterThan(0)
        ->and(
            DB::table('group_member')->count(),
        )->toBeGreaterThan(0);
});

test('organization data command rejects member totals below owner and staff requirement', function () {
    $this->artisan('app:seed-organization-data', [
        '--staff' => 4,
        '--members' => 3,
    ])
        ->assertFailed()
        ->expectsOutputToContain('The members option must be at least 5');
});

test('organization data command can seed into an existing church by id', function () {
    $owner = createChurchUser([
        'name' => 'Existing Owner',
        'email' => 'existing.owner@example.test',
    ]);
    $church = $owner->church;
    $originalChurchName = $church->name;

    createChurchMember([
        'user_id' => $owner->id,
        'added_by' => $owner->id,
        'email' => $owner->email,
        'first_name' => 'Existing',
        'last_name' => 'Owner',
    ], $church);

    $church->setting()->update([
        'tagline' => 'Already configured',
        'website_url' => 'https://existing.example.test',
    ]);

    $this->artisan('app:seed-organization-data', [
        '--church-id' => $church->id,
        '--church-name' => 'Should Not Replace Existing Church',
        '--owner-email' => 'different.owner@example.test',
        '--staff' => 2,
        '--families' => 3,
        '--members' => 6,
        '--groups' => 2,
        '--services' => 3,
        '--notes' => 4,
        '--invitations' => 2,
        '--seed' => 20260425,
    ])
        ->assertSuccessful()
        ->expectsOutputToContain('Organization dataset created successfully.')
        ->expectsOutputToContain(sprintf('Church: %s', $church->name))
        ->expectsOutputToContain(sprintf('Owner email: %s', $owner->email))
        ->expectsOutputToContain('Owner password: unchanged');

    expect(Church::withoutGlobalScopes()->count())->toBe(1)
        ->and($church->fresh()->name)->toBe($originalChurchName)
        ->and($church->fresh()->setting->tagline)->toBe('Already configured')
        ->and($church->fresh()->setting->website_url)->toBe('https://existing.example.test')
        ->and(User::query()->where('church_id', $church->id)->count())->toBe(3)
        ->and(Family::withoutGlobalScopes()->where('church_id', $church->id)->count())->toBe(3)
        ->and(Member::withoutGlobalScopes()->where('church_id', $church->id)->count())->toBe(7)
        ->and(Group::withoutGlobalScopes()->where('church_id', $church->id)->count())->toBe(2)
        ->and(Service::withoutGlobalScopes()->where('church_id', $church->id)->count())->toBe(3)
        ->and(Invitation::withoutGlobalScopes()->where('church_id', $church->id)->count())->toBe(2)
        ->and(MemberNote::withoutGlobalScopes()->where('church_id', $church->id)->count())->toBe(4)
        ->and(Attendance::withoutGlobalScopes()->where('church_id', $church->id)->count())->toBeGreaterThan(0);
});

<?php

declare(strict_types=1);

use App\Models\Member;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('authenticated users can create a member from the members page without browser smoke failures', function () {
    $user = createChurchUser();

    $this->actingAs($user);

    $page = visit('/members');

    $page->assertSee('Members')
        ->assertNoSmoke()
        ->click('Add member')
        ->assertSee('Add member')
        ->type('#first_name', 'Ada')
        ->type('#last_name', 'Okafor')
        ->type('#email', 'browser-member@example.test')
        ->type('#phone', '08011112222')
        ->click('Create member')
        ->assertSee('Ada Okafor')
        ->assertNoSmoke();

    $member = Member::withoutGlobalScopes()
        ->where('church_id', $user->church_id)
        ->where('email', 'browser-member@example.test')
        ->firstOrFail();

    $page->click('Ada Okafor')
        ->assertPathIs(route('members.show', $member, false))
        ->assertSee('Member profile')
        ->assertSee('Ada Okafor')
        ->assertNoSmoke();
});

test('authenticated users can edit a member profile from the browser without javascript failures', function () {
    $user = createChurchUser();
    $member = createChurchMember([
        'first_name' => 'Tosin',
        'last_name' => 'Adebayo',
    ], $user->church);

    $this->actingAs($user);

    $page = visit(route('members.show', $member, false));

    $page->assertSee('Tosin Adebayo')
        ->assertNoSmoke()
        ->click('Edit member')
        ->assertPathIs(route('members.edit', $member, false))
        ->fill('city', 'Abuja')
        ->fill('state', 'FCT')
        ->click('Save changes')
        ->assertSee('Saved')
        ->assertNoSmoke();

    expect($member->fresh()->city)->toBe('Abuja')
        ->and($member->fresh()->state)->toBe('FCT');
});

test('members pages do not emit smoke failures for authenticated users', function () {
    $user = createChurchUser();
    $member = createChurchMember([], $user->church);

    $this->actingAs($user);

    visit([
        '/members',
        route('members.show', $member, false),
        route('members.edit', $member, false),
    ])->assertNoSmoke();
});

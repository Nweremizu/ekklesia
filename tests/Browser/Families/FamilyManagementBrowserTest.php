<?php

declare(strict_types=1);

use App\Models\Family;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('authenticated users can create a family from the families page without browser smoke failures', function () {
    $user = createChurchUser();

    $this->actingAs($user);

    $page = visit('/families');

    $page->assertPathIs('/families')
        ->click('Create family')
        ->assertSee('Create family')
        ->type('#name', 'Browser Family')
        ->type('#primary_phone', '08070000000')
        ->click('#create-family-submit')
        ->assertSee('Browser Family')
        ->assertNoSmoke();

    $family = Family::withoutGlobalScopes()
        ->where('church_id', $user->church_id)
        ->where('name', 'Browser Family')
        ->firstOrFail();

    $page->assertPathIs(route('families.show', $family, false));
});

test('authenticated users can link existing and new members from the family detail screen', function () {
    $user = createChurchUser();
    $family = createChurchFamily(['name' => 'Browser Household'], $user->church);
    $existingMember = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Okafor',
    ], $user->church);

    $this->actingAs($user);

    $page = visit(route('families.show', $family, false));

    $page->assertSee('Browser Household')
        ->assertNoSmoke()
        ->click('#family-add-member-button')
        ->assertSee('Add family member')
        ->click('Ada Okafor')
        ->click('#family-existing-member-submit')
        ->click('#family-tab-members')
        ->assertSee('Ada Okafor')
        ->assertNoSmoke()
        ->click('#family-add-member-button')
        ->click('#family-add-new-tab')
        ->type('#family_member_first_name', 'Samuel')
        ->type('#family_member_last_name', 'Browser')
        ->click('#family-new-member-submit')
        ->click('#family-tab-members')
        ->assertSee('Samuel Browser')
        ->assertNoSmoke();
});

test('family pages do not emit smoke failures for authenticated users and archiving works', function () {
    $user = createChurchUser();
    $family = createChurchFamily(['name' => 'Smoke Family'], $user->church);

    $this->actingAs($user);

    $page = visit(route('families.show', $family, false));

    $page->assertPathIs(route('families.show', $family, false))
        ->assertNoSmoke()
        ->click('Edit family info')
        ->assertSee('Edit Smoke Family')
        ->assertNoSmoke();

    $page = visit(route('families.show', $family, false));

    $page->click('Archive family')
        ->assertSee('Archive family')
        ->type('#family-archive-note', 'Archived during browser test.')
        ->click('#archive-family-submit')
        ->assertSee('Families')
        ->assertNoSmoke();

    expect($family->fresh()->is_archived)->toBeTrue();
});

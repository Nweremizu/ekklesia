<?php

declare(strict_types=1);

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Models\Church;
use App\Models\Family;
use App\Models\Member;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('families index renders filtered households from the current church only', function () {
    $user = createChurchUser();
    $church = $user->church;

    $family = createChurchFamily([
        'name' => 'Adebayo Family',
        'primary_phone' => '08010000000',
        'primary_email' => 'family@example.test',
        'address_line_one' => '12 Palm Avenue',
        'city' => 'Lagos',
        'state' => 'Lagos',
        'country' => 'Nigeria',
    ], $church);

    $head = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Adebayo',
        'family_id' => $family->id,
    ], $church);
    createChurchMember([
        'first_name' => 'Samuel',
        'last_name' => 'Adebayo',
        'family_id' => $family->id,
    ], $church);
    $family->update(['head_id' => $head->id]);

    createChurchFamily(['name' => 'Needs Follow Up'], $church);

    $archivedFamily = createChurchFamily([
        'name' => 'Archived Household',
        'primary_phone' => '08020000000',
        'is_archived' => true,
        'archived_at' => now(),
        'archived_by' => $user->id,
    ], $church);
    $archivedHead = createChurchMember([
        'first_name' => 'David',
        'last_name' => 'Archived',
        'family_id' => $archivedFamily->id,
    ], $church);
    $archivedFamily->update(['head_id' => $archivedHead->id]);

    $otherChurch = Church::factory()->create();
    createChurchFamily(['name' => 'Outside Church'], $otherChurch);

    $response = $this->actingAs($user)->get(route('families.index', [
        'search' => 'Adebayo',
        'status' => 'active',
        'size' => '2_4',
        'per_page' => 30,
    ]));

    $response->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/families')
            ->has('families', 1)
            ->where('families.0.id', $family->id)
            ->where('families.0.member_count', 2)
            ->where('families.0.head.display_name', 'Ada Adebayo')
            ->where('families.0.primary_contact.phone', '08010000000')
            ->where('pagination.total', 1)
            ->where('filters.search', 'Adebayo')
            ->where('filters.status', 'active')
            ->where('filters.size', '2_4')
            ->where('filters.per_page', 30)
            ->where('stats.total', 3)
            ->where('stats.active', 2)
            ->where('stats.archived', 1)
            ->where('stats.incomplete', 1)
            ->where('can.create', true));
});

test('families index is forbidden without families view permission', function () {
    $user = createChurchRoleUser([]);

    $this->actingAs($user)
        ->get(route('families.index'))
        ->assertForbidden();
});

test('families can be created with trimmed metadata and normalized tags', function () {
    $user = createChurchUser();

    $response = $this->actingAs($user)
        ->post(route('families.store'), [
            'name' => '  The Adebayo Family  ',
            'preferred_salutation' => '  The Adebayo Household  ',
            'primary_phone' => ' 08030000000 ',
            'primary_email' => ' family@example.test ',
            'address_line_one' => ' 42 Hope Street ',
            'city' => ' Lagos ',
            'state' => ' Lagos ',
            'country' => ' Nigeria ',
            'notes' => '  Follow up after Sunday service.  ',
            'tags' => ' new family, choir , new family ',
        ]);

    $family = Family::withoutGlobalScopes()
        ->where('church_id', $user->church_id)
        ->where('name', 'The Adebayo Family')
        ->firstOrFail();

    $response->assertRedirect(route('families.show', $family))
        ->assertSessionHas('success', 'Family The Adebayo Family was created.');

    expect($family->preferred_salutation)->toBe('The Adebayo Household')
        ->and($family->primary_phone)->toBe('08030000000')
        ->and($family->primary_email)->toBe('family@example.test')
        ->and($family->city)->toBe('Lagos')
        ->and($family->state)->toBe('Lagos')
        ->and($family->country)->toBe('Nigeria')
        ->and($family->notes)->toBe('Follow up after Sunday service.')
        ->and($family->tags)->toBe(['new family', 'choir'])
        ->and($family->is_archived)->toBeFalse();
});

test('families can be updated with a head from the same family only', function () {
    $user = createChurchUser();
    $church = $user->church;

    $family = createChurchFamily(['name' => 'Current Family'], $church);
    $validHead = createChurchMember([
        'first_name' => 'Grace',
        'last_name' => 'Okafor',
        'family_id' => $family->id,
    ], $church);

    $otherFamily = createChurchFamily(['name' => 'Other Family'], $church);
    $foreignHead = createChurchMember([
        'first_name' => 'Outside',
        'last_name' => 'Household',
        'family_id' => $otherFamily->id,
    ], $church);

    $this->actingAs($user)
        ->from(route('families.edit', $family))
        ->put(route('families.update', $family), [
            'name' => 'Updated Family',
            'preferred_salutation' => 'The Updated Household',
            'primary_phone' => '08040000000',
            'primary_email' => 'updated@example.test',
            'address_line_one' => '10 Main Road',
            'address_line_two' => '',
            'city' => 'Abuja',
            'state' => 'FCT',
            'country' => 'Nigeria',
            'notes' => 'Updated notes',
            'tags' => 'leaders, follow-up',
            'head_id' => $foreignHead->id,
        ])
        ->assertRedirect(route('families.edit', $family))
        ->assertSessionHasErrors(['head_id']);

    $this->actingAs($user)
        ->put(route('families.update', $family), [
            'name' => 'Updated Family',
            'preferred_salutation' => 'The Updated Household',
            'primary_phone' => '08040000000',
            'primary_email' => 'updated@example.test',
            'address_line_one' => '10 Main Road',
            'address_line_two' => '',
            'city' => 'Abuja',
            'state' => 'FCT',
            'country' => 'Nigeria',
            'notes' => 'Updated notes',
            'tags' => 'leaders, follow-up',
            'head_id' => $validHead->id,
        ])
        ->assertRedirect(route('families.show', $family))
        ->assertSessionHas('success', 'Family Updated Family was updated.');

    expect($family->fresh()->name)->toBe('Updated Family')
        ->and($family->fresh()->head_id)->toBe($validHead->id)
        ->and($family->fresh()->tags)->toBe(['leaders', 'follow-up']);
});

test('existing members cannot be moved into another family without confirmation', function () {
    $user = createChurchUser();
    $church = $user->church;

    $currentFamily = createChurchFamily(['name' => 'Current Family'], $church);
    $targetFamily = createChurchFamily(['name' => 'Target Family'], $church);
    $member = createChurchMember([
        'first_name' => 'Ngozi',
        'last_name' => 'Moved',
        'family_id' => $currentFamily->id,
    ], $church);

    $this->actingAs($user)
        ->from(route('families.show', $targetFamily))
        ->post(route('families.members.attach', $targetFamily), [
            'member_id' => $member->id,
            'replace_existing_family' => false,
        ])
        ->assertRedirect(route('families.show', $targetFamily))
        ->assertSessionHasErrors([
            'member_id' => 'Ngozi Moved already belongs to another family. Confirm move before linking.',
        ]);

    expect($member->fresh()->family_id)->toBe($currentFamily->id);
});

test('existing members can be moved into another family and assigned as head', function () {
    $user = createChurchUser();
    $church = $user->church;

    $currentFamily = createChurchFamily(['name' => 'Current Family'], $church);
    $targetFamily = createChurchFamily(['name' => 'Target Family'], $church);
    $member = createChurchMember([
        'first_name' => 'Ngozi',
        'last_name' => 'Moved',
        'family_id' => $currentFamily->id,
    ], $church);

    $this->actingAs($user)
        ->from(route('families.show', $targetFamily))
        ->post(route('families.members.attach', $targetFamily), [
            'member_id' => $member->id,
            'replace_existing_family' => true,
            'make_head' => true,
        ])
        ->assertRedirect(route('families.show', $targetFamily))
        ->assertSessionHas('success', 'Ngozi Moved was linked to Target Family.');

    expect($member->fresh()->family_id)->toBe($targetFamily->id)
        ->and($targetFamily->fresh()->head_id)->toBe($member->id);
});

test('new members can be created inside a family with church membership defaults', function () {
    $user = createChurchUser();
    $church = $user->church;
    $family = createChurchFamily(['name' => 'Inline Family'], $church);

    $church->setting()->firstOrCreate([])->update([
        'default_membership_status' => MembershipStatus::Prospect->value,
        'default_membership_type' => MembershipType::Associate->value,
    ]);

    $this->actingAs($user)
        ->from(route('families.show', $family))
        ->post(route('families.members.store', $family), [
            'first_name' => 'Samuel',
            'last_name' => 'Inline',
            'email' => 'samuel.inline@example.test',
            'phone' => '08050000000',
            'membership_status' => MembershipStatus::Prospect->value,
            'membership_type' => MembershipType::Associate->value,
            'joined_at' => now()->toDateString(),
            'make_head' => true,
        ])
        ->assertRedirect(route('families.show', $family))
        ->assertSessionHas('success', 'Member Samuel Inline was added to Inline Family.');

    $member = Member::withoutGlobalScopes()
        ->where('church_id', $church->id)
        ->where('email', 'samuel.inline@example.test')
        ->firstOrFail();

    expect($member->family_id)->toBe($family->id)
        ->and($member->membership_status)->toBe(MembershipStatus::Prospect)
        ->and($member->membership_type)->toBe(MembershipType::Associate)
        ->and($family->fresh()->head_id)->toBe($member->id);
});

test('archived families reject new members and can be archived with audit notes', function () {
    $user = createChurchUser();
    $church = $user->church;
    $family = createChurchFamily(['name' => 'Archive Me'], $church);
    $member = createChurchMember([
        'first_name' => 'Blocked',
        'last_name' => 'Member',
    ], $church);

    $this->actingAs($user)
        ->post(route('families.archive', $family), [
            'keep_members_active' => true,
            'archive_note' => 'Household moved out of state.',
        ])
        ->assertRedirect(route('families.index'))
        ->assertSessionHas('success', 'Family Archive Me was archived.');

    $this->actingAs($user)
        ->from(route('families.show', $family))
        ->post(route('families.members.attach', $family), [
            'member_id' => $member->id,
            'replace_existing_family' => false,
        ])
        ->assertRedirect(route('families.show', $family))
        ->assertSessionHas('error', 'Archived families cannot accept new members.');

    $family = $family->fresh();

    expect($family->is_archived)->toBeTrue()
        ->and($family->archived_by)->toBe($user->id)
        ->and($family->archived_at)->not->toBeNull()
        ->and($family->notes)->toContain('Household moved out of state.');
});

test('members cannot be detached through another family route', function () {
    $user = createChurchUser();
    $church = $user->church;
    $family = createChurchFamily(['name' => 'Family A'], $church);
    $otherFamily = createChurchFamily(['name' => 'Family B'], $church);
    $member = createChurchMember([
        'first_name' => 'Wrong',
        'last_name' => 'Route',
        'family_id' => $otherFamily->id,
    ], $church);

    $this->actingAs($user)
        ->delete(route('families.members.detach', [$family, $member]))
        ->assertNotFound();
});

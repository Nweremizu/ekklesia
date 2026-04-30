<?php

declare(strict_types=1);

use App\Models\MemberNote;
use App\Permissions\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('authorized users can create update and permanently delete member notes', function () {
    $user = createChurchUser();
    $member = createChurchMember([], $user->church);

    $this->actingAs($user)
        ->from(route('members.show', $member))
        ->post(route('members.notes.store', $member), [
            'type' => 'pastoral',
            'content' => 'Initial follow-up note',
            'is_private' => true,
        ])
        ->assertRedirect(route('members.show', $member))
        ->assertSessionHas('success', 'Note added.');

    $note = MemberNote::query()
        ->where('member_id', $member->id)
        ->firstOrFail();

    expect($note->author_id)->toBe($user->id)
        ->and($note->is_private)->toBeTrue();

    $this->actingAs($user)
        ->from(route('members.show', $member))
        ->put(route('members.notes.update', [$member, $note]), [
            'type' => 'follow_up',
            'content' => 'Updated follow-up note',
            'is_private' => false,
        ])
        ->assertRedirect(route('members.show', $member))
        ->assertSessionHas('success', 'Note updated.');

    expect($note->fresh()->type)->toBe('follow_up')
        ->and($note->fresh()->content)->toBe('Updated follow-up note')
        ->and($note->fresh()->is_private)->toBeFalse();

    $this->actingAs($user)
        ->from(route('members.show', $member))
        ->delete(route('members.notes.destroy', [$member, $note]))
        ->assertRedirect(route('members.show', $member))
        ->assertSessionHas('success', 'Note deleted.');

    expect(MemberNote::withTrashed()->find($note->id))->toBeNull();
});

test('member show hides other peoples private notes from viewers without the private note permission', function () {
    $owner = createChurchUser();
    $church = $owner->church;
    $viewer = createChurchRoleUser([
        Permission::MEMBERS_VIEW,
        Permission::MEMBERS_UPDATE,
    ], $church, [
        'name' => 'Viewer',
        'email' => 'viewer@example.test',
    ]);

    $member = createChurchMember([], $church);

    MemberNote::query()->create([
        'church_id' => $church->id,
        'member_id' => $member->id,
        'author_id' => $owner->id,
        'type' => 'general',
        'content' => 'Visible public note',
        'is_private' => false,
    ]);

    MemberNote::query()->create([
        'church_id' => $church->id,
        'member_id' => $member->id,
        'author_id' => $owner->id,
        'type' => 'pastoral',
        'content' => 'Hidden private note',
        'is_private' => true,
    ]);

    MemberNote::query()->create([
        'church_id' => $church->id,
        'member_id' => $member->id,
        'author_id' => $viewer->id,
        'type' => 'follow_up',
        'content' => 'Viewer private note',
        'is_private' => true,
    ]);

    $this->actingAs($viewer)
        ->get(route('members.show', $member))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/members/show')
            ->has('notes', 2)
            ->where('notes', fn ($notes): bool => collect($notes)
                ->pluck('content')
                ->sort()
                ->values()
                ->all() === [
                    'Viewer private note',
                    'Visible public note',
                ]));
});

test('member note mutations are forbidden without members update permission', function () {
    $owner = createChurchUser();
    $viewer = createChurchRoleUser([Permission::MEMBERS_VIEW], $owner->church);
    $member = createChurchMember([], $owner->church);

    $this->actingAs($viewer)
        ->post(route('members.notes.store', $member), [
            'type' => 'general',
            'content' => 'Should not be allowed',
        ])
        ->assertForbidden();
});

test('member notes cannot be updated or deleted through a different member route binding', function () {
    $user = createChurchUser();
    $firstMember = createChurchMember([], $user->church);
    $secondMember = createChurchMember([], $user->church);

    $note = MemberNote::query()->create([
        'church_id' => $user->church_id,
        'member_id' => $firstMember->id,
        'author_id' => $user->id,
        'type' => 'general',
        'content' => 'Scoped note',
        'is_private' => false,
    ]);

    $this->actingAs($user)
        ->put(route('members.notes.update', [$secondMember, $note]), [
            'type' => 'general',
            'content' => 'Wrong member route',
        ])
        ->assertNotFound();

    $this->actingAs($user)
        ->delete(route('members.notes.destroy', [$secondMember, $note]))
        ->assertNotFound();
});

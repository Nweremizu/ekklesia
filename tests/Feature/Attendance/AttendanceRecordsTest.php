<?php

declare(strict_types=1);

use App\Enums\AttendanceStatus;
use App\Enums\MembershipStatus;
use App\Models\Church;
use App\Permissions\Permission;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('bulk attendance marking creates updates and removes records in one request', function () {
    $user = createChurchUser();
    $church = $user->church;
    $service = createChurchService([], $church, $user);
    $memberToCreate = createChurchMember([], $church);
    $memberToUpdate = createChurchMember([], $church);
    $memberToDelete = createChurchMember([], $church);

    createChurchAttendance([
        'status' => AttendanceStatus::ABSENT->value,
    ], $church, $service, $memberToUpdate, $user);
    createChurchAttendance([
        'status' => AttendanceStatus::EXCUSED->value,
    ], $church, $service, $memberToDelete, $user);

    $this->actingAs($user)
        ->from(route('attendance.show', $service))
        ->post(route('attendance.records.store', $service), [
            'records' => [
                [
                    'member_id' => $memberToCreate->id,
                    'status' => AttendanceStatus::PRESENT->value,
                ],
                [
                    'member_id' => $memberToUpdate->id,
                    'status' => AttendanceStatus::LATE->value,
                ],
                [
                    'member_id' => $memberToDelete->id,
                    'status' => null,
                ],
            ],
        ])
        ->assertRedirect(route('attendance.show', $service));

    $this->assertDatabaseHas('attendance', [
        'service_id' => $service->id,
        'member_id' => $memberToCreate->id,
        'status' => AttendanceStatus::PRESENT->value,
        'church_id' => $church->id,
        'marked_by' => $user->id,
    ]);
    $this->assertDatabaseHas('attendance', [
        'service_id' => $service->id,
        'member_id' => $memberToUpdate->id,
        'status' => AttendanceStatus::LATE->value,
    ]);
    $this->assertDatabaseMissing('attendance', [
        'service_id' => $service->id,
        'member_id' => $memberToDelete->id,
    ]);
});

test('bulk attendance marking rejects foreign deleted and duplicate members', function () {
    $user = createChurchUser();
    $church = $user->church;
    $service = createChurchService([], $church, $user);

    $foreignMember = createChurchMember([], Church::factory()->create());
    $deletedMember = createChurchMember([], $church);
    $deletedMember->delete();
    $validMember = createChurchMember([], $church);

    $this->actingAs($user)
        ->from(route('attendance.show', $service))
        ->post(route('attendance.records.store', $service), [
            'records' => [
                [
                    'member_id' => $foreignMember->id,
                    'status' => AttendanceStatus::PRESENT->value,
                ],
                [
                    'member_id' => $deletedMember->id,
                    'status' => AttendanceStatus::PRESENT->value,
                ],
                [
                    'member_id' => $validMember->id,
                    'status' => AttendanceStatus::PRESENT->value,
                ],
                [
                    'member_id' => $validMember->id,
                    'status' => AttendanceStatus::LATE->value,
                ],
            ],
        ])
        ->assertRedirect(route('attendance.show', $service))
        ->assertSessionHasErrors([
            'records.0.member_id',
            'records.1.member_id',
            'records.3.member_id',
        ]);
});

test('bulk attendance marking rejects ineligible members and invalid statuses', function () {
    $user = createChurchUser();
    $church = $user->church;
    $service = createChurchService([], $church, $user);
    $transferredMember = createChurchMember([
        'membership_status' => MembershipStatus::Transferred->value,
    ], $church);
    $activeMember = createChurchMember([], $church);

    $this->actingAs($user)
        ->from(route('attendance.show', $service))
        ->post(route('attendance.records.store', $service), [
            'records' => [
                [
                    'member_id' => $transferredMember->id,
                    'status' => AttendanceStatus::PRESENT->value,
                ],
                [
                    'member_id' => $activeMember->id,
                    'status' => 'checked-in',
                ],
            ],
        ])
        ->assertRedirect(route('attendance.show', $service))
        ->assertSessionHasErrors([
            'records.0.member_id',
            'records.1.status',
        ]);
});

test('bulk attendance marking is forbidden for users who can only view attendance', function () {
    $owner = createChurchUser();
    $user = createChurchRoleUser([Permission::ATTENDANCE_VIEW], $owner->church);
    $service = createChurchService([], $owner->church, $owner);
    $member = createChurchMember([], $owner->church);

    $this->actingAs($user)
        ->post(route('attendance.records.store', $service), [
            'records' => [
                [
                    'member_id' => $member->id,
                    'status' => AttendanceStatus::PRESENT->value,
                ],
            ],
        ])
        ->assertForbidden();
});

test('attendance records can be updated with attendance update permission', function () {
    $owner = createChurchUser();
    $user = createChurchRoleUser([Permission::ATTENDANCE_UPDATE], $owner->church);
    $service = createChurchService([], $owner->church, $owner);
    $attendance = createChurchAttendance([
        'status' => AttendanceStatus::ABSENT->value,
    ], $owner->church, $service, createChurchMember([], $owner->church), $owner);

    $this->actingAs($user)
        ->from(route('attendance.show', $service))
        ->put(route('attendance.records.update', [$service, $attendance]), [
            'status' => AttendanceStatus::EXCUSED->value,
        ])
        ->assertRedirect(route('attendance.show', $service));

    expect($attendance->fresh()->status)->toBe(AttendanceStatus::EXCUSED);
});

test('attendance update rejects invalid statuses', function () {
    $owner = createChurchUser();
    $user = createChurchRoleUser([Permission::ATTENDANCE_UPDATE], $owner->church);
    $service = createChurchService([], $owner->church, $owner);
    $attendance = createChurchAttendance([], $owner->church, $service, createChurchMember([], $owner->church), $owner);

    $this->actingAs($user)
        ->from(route('attendance.show', $service))
        ->put(route('attendance.records.update', [$service, $attendance]), [
            'status' => 'checked-in',
        ])
        ->assertRedirect(route('attendance.show', $service))
        ->assertSessionHasErrors(['status']);
});

test('attendance update rejects route tampering with a mismatched service', function () {
    $user = createChurchUser();
    $church = $user->church;
    $firstService = createChurchService(['name' => 'First'], $church, $user);
    $secondService = createChurchService(['name' => 'Second'], $church, $user);
    $attendance = createChurchAttendance([], $church, $firstService, createChurchMember([], $church), $user);

    $this->actingAs($user)
        ->put(route('attendance.records.update', [$secondService, $attendance]), [
            'status' => AttendanceStatus::LATE->value,
        ])
        ->assertNotFound();
});

test('attendance update is forbidden without attendance update permission', function () {
    $owner = createChurchUser();
    $user = createChurchRoleUser([Permission::ATTENDANCE_RECORD], $owner->church);
    $service = createChurchService([], $owner->church, $owner);
    $attendance = createChurchAttendance([], $owner->church, $service, createChurchMember([], $owner->church), $owner);

    $this->actingAs($user)
        ->put(route('attendance.records.update', [$service, $attendance]), [
            'status' => AttendanceStatus::LATE->value,
        ])
        ->assertForbidden();
});

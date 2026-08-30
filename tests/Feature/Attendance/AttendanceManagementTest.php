<?php

declare(strict_types=1);

use App\Enums\AttendanceStatus;
use App\Models\Attendance;
use App\Models\Church;
use App\Models\ChurchSetting;
use App\Models\Service;
use App\Permissions\Permission;
use App\Services\Attendance\AttendanceLockService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('attendance index renders current church services with present counts only', function () {
    $user = createChurchUser();
    $church = $user->church;

    $latestService = createChurchService([
        'name' => 'Sunday Celebration',
        'service_type' => 'Sunday Worship',
        'service_date' => '2026-04-20 09:00:00',
    ], $church, $user);
    $olderService = createChurchService([
        'name' => 'Midweek Prayer',
        'service_type' => 'Prayer',
        'service_date' => '2026-04-16 18:00:00',
    ], $church, $user);

    createChurchAttendance([
        'status' => AttendanceStatus::PRESENT->value,
    ], $church, $latestService, createChurchMember([], $church), $user);
    createChurchAttendance([
        'status' => AttendanceStatus::LATE->value,
    ], $church, $latestService, createChurchMember([], $church), $user);
    createChurchAttendance([
        'status' => AttendanceStatus::ABSENT->value,
    ], $church, $latestService, createChurchMember([], $church), $user);
    createChurchAttendance([
        'status' => AttendanceStatus::PRESENT->value,
    ], $church, $olderService, createChurchMember([], $church), $user);

    $foreignChurch = Church::factory()->create();
    $foreignUser = createChurchUser([], $foreignChurch);
    $foreignService = createChurchService([
        'name' => 'Foreign Service',
        'service_date' => '2026-04-21 09:00:00',
    ], $foreignChurch, $foreignUser);
    createChurchAttendance([
        'status' => AttendanceStatus::PRESENT->value,
    ], $foreignChurch, $foreignService, createChurchMember([], $foreignChurch), $foreignUser);

    $this->actingAs($user)
        ->get(route('attendance.index'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/attendance')
            ->has('services', 2)
            ->where('services.0.id', $latestService->id)
            ->where('services.0.present_count', 2)
            ->where('services.0.lock_state', 'locked')
            ->where('services.1.id', $olderService->id)
            ->where('services.1.present_count', 1)
            ->where('can.create_service', true)
            ->where('settings.services.attendance_capture_mode', 'roster'));
});

test('attendance index is forbidden without attendance permissions', function () {
    $user = createChurchRoleUser([]);

    $this->actingAs($user)
        ->get(route('attendance.index'))
        ->assertForbidden();
});

test('services can be created with church defaults and trimmed values', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-04-25 06:45:00', 'UTC'));

    $user = createChurchUser();
    $church = $user->church;
    $church->update(['timezone' => 'UTC']);
    $church->setting()->firstOrCreate([])->update([
        'default_service_time' => '1970-01-01 09:30:00',
    ]);

    $response = $this->actingAs($user)
        ->post(route('attendance.services.store'), [
            'name' => '  Easter Celebration  ',
            'service_type' => '  Sunday Worship  ',
        ]);

    $service = Service::withoutGlobalScopes()
        ->where('church_id', $church->id)
        ->firstOrFail();

    $response->assertRedirect(route('attendance.show', $service));

    expect($service->name)->toBe('Easter Celebration')
        ->and($service->service_type)->toBe('Sunday Worship')
        ->and($service->created_by)->toBe($user->id)
        ->and($service->service_date?->format('Y-m-d H:i:s'))->toBe('2026-04-25 09:30:00')
        ->and($service->service_timezone)->toBe('UTC')
        ->and($service->attendance_lock_at?->format('Y-m-d H:i:s'))->toBe('2026-04-25 19:30:00');

    Carbon::setTestNow();
});

test('new churches receive default attendance service templates', function () {
    $user = createChurchUser();

    $setting = $user->church->resolveSetting()->fresh();

    expect($setting)->toBeInstanceOf(ChurchSetting::class)
        ->and($setting->default_service_time?->format('H:i'))->toBe('09:00')
        ->and($setting->normalizedServiceTemplates())->toBe(ChurchSetting::defaultServiceTemplates());
});

test('service creation is forbidden without attendance record permission', function () {
    $owner = createChurchUser();
    $user = createChurchRoleUser([Permission::ATTENDANCE_VIEW], $owner->church);

    $this->actingAs($user)
        ->post(route('attendance.services.store'), [
            'name' => 'Blocked Service',
            'service_type' => 'Sunday Worship',
            'service_date' => now()->toDateTimeString(),
        ])
        ->assertForbidden();
});

test('attendance show renders eligible members with linked family and group data', function () {
    $user = createChurchUser();
    $church = $user->church;
    $family = createChurchFamily(['name' => 'Adebayo Family'], $church);
    $group = createChurchGroup(['name' => 'Choir'], $church);
    $service = createChurchService(['name' => 'Roster Service'], $church, $user);

    $activeMember = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Adebayo',
        'family_id' => $family->id,
        'membership_status' => 'active',
    ], $church);
    $inactiveMember = createChurchMember([
        'first_name' => 'Bola',
        'membership_status' => 'inactive',
    ], $church);
    $visitor = createChurchMember([
        'first_name' => 'Visitor',
        'membership_status' => 'visitor',
    ], $church);
    $prospect = createChurchMember([
        'first_name' => 'Prospect',
        'membership_status' => 'prospect',
    ], $church);
    $deletedMember = createChurchMember([
        'first_name' => 'Deleted',
    ], $church);
    $deletedMember->delete();

    attachMemberToGroup($group, $activeMember);

    createChurchAttendance([
        'status' => AttendanceStatus::PRESENT->value,
    ], $church, $service, $activeMember, $user);
    createChurchAttendance([
        'status' => AttendanceStatus::LATE->value,
    ], $church, $service, $inactiveMember, $user);

    createChurchMember([], Church::factory()->create());

    $this->actingAs($user)
        ->get(route('attendance.show', $service))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/attendance/show')
            ->where('service.id', $service->id)
            ->where('service.lock_state', 'open')
            ->where('can.mark', true)
            ->where('can.update', true)
            ->loadDeferredProps('roster', fn (AssertableInertia $roster) => $roster
                ->has('members', 4)
                ->where('members', fn ($members): bool => collect($members)->contains(
                    fn ($member): bool => data_get($member, 'id') === $activeMember->id
                        && data_get($member, 'family_name') === 'Adebayo Family'
                        && in_array($group->id, (array) data_get($member, 'group_ids', []), true),
                ))
                ->has('groups', 1)
                ->has('families', 1)
            ));
});

test('attendance show allows view-only users to inspect a roster without edit capabilities', function () {
    $owner = createChurchUser();
    $viewer = createChurchRoleUser([Permission::ATTENDANCE_VIEW], $owner->church);
    $service = createChurchService(['name' => 'View Only Service'], $owner->church, $owner);
    $member = createChurchMember([
        'first_name' => 'Viewer',
        'last_name' => 'Member',
    ], $owner->church);

    createChurchAttendance([
        'status' => AttendanceStatus::PRESENT->value,
    ], $owner->church, $service, $member, $owner);

    $this->actingAs($viewer)
        ->get(route('attendance.show', $service))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/attendance/show')
            ->where('service.id', $service->id)
            ->where('can.mark', false)
            ->where('can.update', false));
});

test('attendance show reports locked services and owner override capability', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-04-25 20:00:00', 'UTC'));

    $owner = createChurchUser();
    $service = createChurchService([
        'service_date' => '2026-04-25 08:00:00',
    ], $owner->church, $owner);

    $this->actingAs($owner)
        ->get(route('attendance.show', $service))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/attendance/show')
            ->where('service.lock_state', 'locked')
            ->where('service.is_locked', true)
            ->where('can.mark', false)
            ->where('can.override_lock', true));

    Carbon::setTestNow();
});

test('attendance show reports active overrides as editable', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-04-25 20:00:00', 'UTC'));

    $owner = createChurchUser();
    $service = createChurchService([
        'service_date' => '2026-04-25 08:00:00',
        'attendance_lock_override_until' => now('UTC')->addMinutes(AttendanceLockService::DEFAULT_OVERRIDE_MINUTES),
        'attendance_lock_override_by' => $owner->id,
        'attendance_lock_override_reason' => 'Late usher sheet reconciliation.',
    ], $owner->church, $owner);

    $this->actingAs($owner)
        ->get(route('attendance.show', $service))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/attendance/show')
            ->where('service.lock_state', 'override')
            ->where('service.is_locked', false)
            ->where('can.mark', true)
            ->where('can.override_lock', true));

    Carbon::setTestNow();
});

test('service creation validates required fields and does not persist invalid payloads', function () {
    $user = createChurchUser();

    $this->actingAs($user)
        ->from(route('attendance.index'))
        ->post(route('attendance.services.store'), [
            'name' => '   ',
            'service_type' => '',
            'service_date' => 'not-a-date',
        ])
        ->assertRedirect(route('attendance.index'))
        ->assertSessionHasErrors([
            'name',
            'service_type',
            'service_date',
        ]);

    expect(Service::withoutGlobalScopes()->count())->toBe(0);
});

test('permanently deleting a member cascades to remove their attendance records', function () {
    $user = createChurchUser();
    $church = $user->church;
    $member = createChurchMember([], $church);
    $service = createChurchService([], $church, $user);
    $attendance = createChurchAttendance([], $church, $service, $member, $user);

    expect(Attendance::withoutGlobalScopes()->where('id', $attendance->id)->exists())->toBeTrue();

    $member->forceDelete();

    expect(Attendance::withoutGlobalScopes()->where('id', $attendance->id)->exists())->toBeFalse();
});

test('attendance show deferred roster excludes non-roster-eligible membership statuses', function () {
    $user = createChurchUser();
    $church = $user->church;
    $service = createChurchService([], $church, $user);

    $eligible = createChurchMember(['membership_status' => 'active'], $church);
    createChurchMember(['membership_status' => 'transferred'], $church);
    createChurchMember(['membership_status' => 'deceased'], $church);

    $this->actingAs($user)
        ->get(route('attendance.show', $service))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->loadDeferredProps('roster', fn (AssertableInertia $roster) => $roster
                ->has('members', 1)
                ->where('members.0.id', $eligible->id)
            ));
});

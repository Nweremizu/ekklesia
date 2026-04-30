<?php

declare(strict_types=1);

use App\Enums\AttendanceStatus;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('authenticated users can create a service from the attendance page without browser smoke failures', function () {
    $user = createChurchUser();
    $user->church->setting()->firstOrCreate([])->update([
        'service_templates' => [],
    ]);

    $this->actingAs($user);

    $page = visit('/attendance');

    $page->assertSee('Attendance')
        ->assertNoSmoke()
        ->click('New service')
        ->assertSee('New service')
        ->type('#service_type', 'Sunday Worship')
        ->type('#name', 'Browser Attendance Service')
        ->click('#create-service-submit')
        ->assertSee('Browser Attendance Service')
        ->assertNoSmoke();

    $service = Service::withoutGlobalScopes()
        ->where('church_id', $user->church_id)
        ->where('name', 'Browser Attendance Service')
        ->firstOrFail();

    $page->assertPathIs(route('attendance.show', $service, false));
});

test('authenticated users can mark attendance from the roster without javascript failures', function () {
    $user = createChurchUser();
    $service = createChurchService([
        'name' => 'Browser Roster Service',
    ], $user->church, $user);
    $member = createChurchMember([
        'first_name' => 'Ada',
        'last_name' => 'Okafor',
    ], $user->church);

    $this->actingAs($user);

    $page = visit(route('attendance.show', $service, false));

    $page->assertSee('Browser Roster Service')
        ->assertSee('Ada Okafor')
        ->assertNoSmoke()
        ->click("#attendance-status-{$member->id}-present")
        ->click('#attendance-save-changes')
        ->assertSee('Everything saved')
        ->assertSee('Present')
        ->assertNoSmoke();

    expect(
        $service->attendances()
            ->withoutGlobalScopes()
            ->where('member_id', $member->id)
            ->value('status'),
    )->toBe(AttendanceStatus::PRESENT);
});

test('attendance pages do not emit smoke failures for authenticated users', function () {
    $user = createChurchUser();
    $service = createChurchService([], $user->church, $user);
    createChurchMember([], $user->church);

    $this->actingAs($user);

    visit([
        '/attendance',
        route('attendance.show', $service, false),
    ])->assertNoSmoke();
});

<?php

declare(strict_types=1);

use App\Enums\AttendanceStatus;
use App\Models\Attendance;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

test('attendance casts status attributes to the attendance status enum', function () {
    $attendance = new Attendance([
        'status' => AttendanceStatus::LATE->value,
    ]);

    expect($attendance->status)->toBe(AttendanceStatus::LATE);
});

test('service of type scope trims values and ignores blank filters', function () {
    $user = createChurchUser();
    $church = $user->church;
    $matchingService = createChurchService([
        'service_type' => 'Sunday Worship',
    ], $church, $user);
    createChurchService([
        'service_type' => 'Prayer Meeting',
    ], $church, $user);

    $this->actingAs($user);

    $filteredIds = Service::query()
        ->ofType('  Sunday Worship  ')
        ->pluck('id')
        ->all();

    $unfilteredIds = Service::query()
        ->ofType('   ')
        ->pluck('id')
        ->all();

    expect($filteredIds)->toBe([$matchingService->id])
        ->and($unfilteredIds)->toHaveCount(2);
});

test('attendance global scope only returns records for the authenticated church', function () {
    $user = createChurchUser();
    $church = $user->church;
    $visibleAttendance = createChurchAttendance([], $church, createChurchService([], $church, $user), createChurchMember([], $church), $user);

    $foreignChurch = createChurchUser()->church;
    createChurchAttendance([], $foreignChurch);

    $this->actingAs($user);

    expect(Attendance::query()->pluck('id')->all())->toBe([$visibleAttendance->id]);
});

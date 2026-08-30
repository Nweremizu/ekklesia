<?php

declare(strict_types=1);

use App\Enums\AttendanceStatus;
use App\Enums\MembershipStatus;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

test('dashboard is accessible to authenticated church members', function () {
    $user = createChurchUser();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('dashboard')
            ->has('members')
            ->has('lastService')
            ->has('attendanceOverviewTrend')
            ->has('attendanceTrend')
            ->has('attendanceTrendMeta')
            ->has('atRisk')
            ->has('upcomingBirthdays')
            ->has('recentJoiners')
            ->has('demographics')
            ->has('groupEngagement'));
});

test('dashboard is not accessible to unauthenticated visitors', function () {
    $this->get(route('dashboard'))->assertRedirect(route('login'));
});

test('dashboard membership stats count members grouped by status', function () {
    $user = createChurchUser();
    $church = $user->church;

    createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    createChurchMember(['membership_status' => MembershipStatus::Visitor->value], $church);
    createChurchMember(['membership_status' => MembershipStatus::Inactive->value], $church);

    // Members from a different church must not appear.
    createChurchMember(['membership_status' => MembershipStatus::Active->value]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('members.total', 4)
            ->where('members.active', 2)
            ->where('members.visitors', 1)
            ->where('members.inactive', 1)
            ->where('members.by_status.active', 2)
            ->where('members.by_status.visitor', 1)
        );
});

test('dashboard new_this_month counts members joined or created this calendar month', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-18 12:00:00', 'UTC'));

    $user = createChurchUser();
    $church = $user->church;

    // Joined this month.
    createChurchMember(['joined_at' => '2026-06-01', 'created_at' => '2026-05-28'], $church);
    createChurchMember(['joined_at' => '2026-06-15', 'created_at' => '2026-06-15'], $church);

    // Created this month but no joined_at — should count via created_at fallback.
    createChurchMember(['joined_at' => null, 'created_at' => '2026-06-10'], $church);

    // Joined last month.
    createChurchMember(['joined_at' => '2026-05-10', 'created_at' => '2026-05-10'], $church);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('members.new_this_month', 3)
            ->where('members.new_last_month', 1)
            ->where('members.delta', 2)
        );

    Carbon::setTestNow();
});

test('dashboard last service summary returns correct attendance counts and rate', function () {
    $user = createChurchUser();
    $church = $user->church;

    createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);

    $service = createChurchService(['service_date' => now()->subHours(2)], $church, $user);

    $present1 = createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    $present2 = createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    $late = createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    $absent = createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);

    createChurchAttendance(['status' => AttendanceStatus::PRESENT->value], $church, $service, $present1, $user);
    createChurchAttendance(['status' => AttendanceStatus::PRESENT->value], $church, $service, $present2, $user);
    createChurchAttendance(['status' => AttendanceStatus::LATE->value], $church, $service, $late, $user);
    createChurchAttendance(['status' => AttendanceStatus::ABSENT->value], $church, $service, $absent, $user);

    // 8 active members total; 2 present + 1 late = 3 attending → rate = round(3/8 * 100) = 38
    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('lastService.service.id', $service->id)
            ->where('lastService.present', 2)
            ->where('lastService.late', 1)
            ->where('lastService.absent', 1)
            ->where('lastService.total_marked', 4)
            ->where('lastService.active_members', 8)
            ->where('lastService.rate', 38)
        );
});

test('dashboard last service is null when no services exist', function () {
    $user = createChurchUser();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('lastService.service', null)
            ->where('lastService.rate', 0)
        );
});

test('dashboard attendance trend returns one entry per requested week period', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-18 12:00:00', 'UTC'));

    $user = createChurchUser();
    $church = $user->church;

    createChurchService(['service_date' => '2026-06-12 09:00:00', 'service_type' => 'Sunday Worship'], $church, $user);
    createChurchService(['service_date' => '2026-06-05 09:00:00', 'service_type' => 'Sunday Worship'], $church, $user);

    $this->actingAs($user)
        ->get(route('dashboard', ['trend_granularity' => 'week', 'trend_count' => '3']))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('attendanceOverviewTrend', fn ($trend) => count($trend) === 3)
            ->where('attendanceTrendMeta.granularity', 'week')
            ->where('attendanceTrendMeta.count', 3)
        );

    Carbon::setTestNow();
});

test('dashboard attendance trend returns one entry per requested month period', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-18 12:00:00', 'UTC'));

    $user = createChurchUser();

    $this->actingAs($user)
        ->get(route('dashboard', ['trend_granularity' => 'month', 'trend_count' => '4']))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('attendanceOverviewTrend', fn ($trend) => count($trend) === 4)
            ->where('attendanceTrendMeta.granularity', 'month')
        );

    Carbon::setTestNow();
});

test('dashboard at-risk returns no_service_type reason when no service type is selected', function () {
    $user = createChurchUser();

    // Override church settings to have no service templates so serviceTypeOptions is empty.
    $user->church->resolveSetting()->update(['service_templates' => []]);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('atRisk.reason', 'no_service_type')
            ->where('atRisk.members', [])
        );
});

test('dashboard at-risk returns insufficient_services when weeks are missing services', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-18 12:00:00', 'UTC'));

    $user = createChurchUser();
    $church = $user->church;

    // Only 1 week has a service out of required 3 — algorithm requires all weeks to have a service.
    createChurchService([
        'service_date' => '2026-06-12 09:00:00',
        'service_type' => 'Sunday Worship',
    ], $church, $user);

    $this->actingAs($user)
        ->get(route('dashboard', ['service_type' => 'Sunday Worship']))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('atRisk.reason', 'insufficient_services')
        );

    Carbon::setTestNow();
});

test('dashboard at-risk identifies active members absent from all services in past 3 weeks', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-18 12:00:00', 'UTC'));

    $user = createChurchUser();
    $church = $user->church;

    $service1 = createChurchService(['service_date' => '2026-05-28 09:00:00', 'service_type' => 'Sunday Worship'], $church, $user);
    $service2 = createChurchService(['service_date' => '2026-06-04 09:00:00', 'service_type' => 'Sunday Worship'], $church, $user);
    $service3 = createChurchService(['service_date' => '2026-06-11 09:00:00', 'service_type' => 'Sunday Worship'], $church, $user);

    $atRisk = createChurchMember(['membership_status' => MembershipStatus::Active->value, 'first_name' => 'Ada'], $church);
    $attending = createChurchMember(['membership_status' => MembershipStatus::Active->value, 'first_name' => 'Bola'], $church);

    // Attending member was present at all three services.
    createChurchAttendance(['status' => AttendanceStatus::PRESENT->value], $church, $service1, $attending, $user);
    createChurchAttendance(['status' => AttendanceStatus::PRESENT->value], $church, $service2, $attending, $user);
    createChurchAttendance(['status' => AttendanceStatus::PRESENT->value], $church, $service3, $attending, $user);

    $this->actingAs($user)
        ->get(route('dashboard', ['service_type' => 'Sunday Worship']))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('atRisk.reason', null)
            ->where('atRisk.members', fn ($members): bool => collect($members)->contains(
                fn ($m): bool => $m['id'] === $atRisk->id
            ))
            ->where('atRisk.members', fn ($members): bool => collect($members)->doesntContain(
                fn ($m): bool => $m['id'] === $attending->id
            ))
        );

    Carbon::setTestNow();
});

test('dashboard upcoming birthdays returns members with birthdays in the next 7 days', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-18', 'UTC'));

    $user = createChurchUser();
    $church = $user->church;

    // Birthday today.
    $today = createChurchMember(['date_of_birth' => '1995-06-18'], $church);

    // Birthday in 5 days.
    $soon = createChurchMember(['date_of_birth' => '1998-06-23'], $church);

    // Birthday in 10 days — outside the 7-day window.
    $outside = createChurchMember(['date_of_birth' => '2000-06-28'], $church);

    // No DOB.
    createChurchMember(['date_of_birth' => null], $church);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('upcomingBirthdays', fn ($bdays): bool => count($bdays) === 2
                && collect($bdays)->contains(fn ($b): bool => $b['id'] === $today->id)
                && collect($bdays)->contains(fn ($b): bool => $b['id'] === $soon->id)
                && collect($bdays)->doesntContain(fn ($b): bool => $b['id'] === $outside->id)
            )
        );

    Carbon::setTestNow();
});

test('dashboard upcoming birthday includes days_away and turns age', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-18', 'UTC'));

    $user = createChurchUser();
    $church = $user->church;

    // Born 1990-06-20 → turns 36 in 2 days.
    $member = createChurchMember(['date_of_birth' => '1990-06-20'], $church);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('upcomingBirthdays', fn ($bdays): bool => collect($bdays)->contains(
                fn ($b): bool => $b['id'] === $member->id
                    && $b['days_away'] === 2
                    && $b['turns'] === 36
            ))
        );

    Carbon::setTestNow();
});

test('dashboard recent joiners returns active members with joined_at ordered most recent first', function () {
    $user = createChurchUser();
    $church = $user->church;

    $first = createChurchMember([
        'membership_status' => MembershipStatus::Active->value,
        'joined_at' => '2026-05-01',
    ], $church);
    $second = createChurchMember([
        'membership_status' => MembershipStatus::Active->value,
        'joined_at' => '2026-06-10',
    ], $church);

    // Inactive member with joined_at — should not appear.
    createChurchMember([
        'membership_status' => MembershipStatus::Inactive->value,
        'joined_at' => '2026-06-15',
    ], $church);

    // Active member with no joined_at — should not appear.
    createChurchMember(['membership_status' => MembershipStatus::Active->value, 'joined_at' => null], $church);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('recentJoiners', fn ($joiners): bool => count($joiners) === 2
                && $joiners[0]['id'] === $second->id  // most recent first
                && $joiners[1]['id'] === $first->id
            )
        );
});

test('dashboard demographics counts gender and assigns members to age buckets', function () {
    Carbon::setTestNow(CarbonImmutable::parse('2026-06-18', 'UTC'));

    $user = createChurchUser();
    $church = $user->church;

    // 2 female
    createChurchMember(['gender' => 'female', 'date_of_birth' => '2000-01-01'], $church); // 26 → 18–29
    createChurchMember(['gender' => 'female', 'date_of_birth' => null], $church);

    // 1 male, age 45 → 45–64
    createChurchMember(['gender' => 'male', 'date_of_birth' => '1981-01-01'], $church);

    // 1 other, age 70 → 65+
    createChurchMember(['gender' => 'other', 'date_of_birth' => '1956-01-01'], $church);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('demographics.gender.female', 2)
            ->where('demographics.gender.male', 1)
            ->where('demographics.gender.other', 1)
            ->where('demographics.unknown_dob', 1)
            ->where('demographics.age_buckets', fn ($buckets): bool => collect($buckets)->contains(
                fn ($b): bool => $b['range'] === '18–29' && $b['count'] === 1
            ) && collect($buckets)->contains(
                fn ($b): bool => $b['range'] === '45–64' && $b['count'] === 1
            ) && collect($buckets)->contains(
                fn ($b): bool => $b['range'] === '65+' && $b['count'] === 1
            ))
        );

    Carbon::setTestNow();
});

test('dashboard group engagement returns top groups by member count', function () {
    $user = createChurchUser();
    $church = $user->church;

    $large = createChurchGroup(['name' => 'Choir', 'is_active' => true], $church);
    $small = createChurchGroup(['name' => 'Prayer Cell', 'is_active' => true], $church);

    foreach (range(1, 5) as $_) {
        attachMemberToGroup($large, createChurchMember([], $church));
    }
    attachMemberToGroup($small, createChurchMember([], $church));

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('groupEngagement.top_by_size.0.id', $large->id)
            ->where('groupEngagement.top_by_size.0.members_count', 5)
            ->where('groupEngagement.top_by_size.1.id', $small->id)
            ->where('groupEngagement.top_by_size.1.members_count', 1)
        );
});

test('dashboard group engagement excludes inactive groups', function () {
    $user = createChurchUser();
    $church = $user->church;

    $active = createChurchGroup(['name' => 'Choir', 'is_active' => true], $church);
    $inactive = createChurchGroup(['name' => 'Disbanded', 'is_active' => false], $church);

    attachMemberToGroup($active, createChurchMember([], $church));
    attachMemberToGroup($inactive, createChurchMember([], $church));

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('groupEngagement.top_by_size', fn ($groups): bool => collect($groups)->contains(
                fn ($g): bool => $g['id'] === $active->id
            ) && collect($groups)->doesntContain(
                fn ($g): bool => $g['id'] === $inactive->id
            ))
        );
});

test('dashboard scopes all analytics to the current church only', function () {
    $user = createChurchUser();
    $church = $user->church;

    // Seed the current church.
    createChurchMember(['membership_status' => MembershipStatus::Active->value], $church);
    createChurchService(['service_date' => now()->subHour()], $church, $user);

    // Seed a completely separate church — none of this should appear.
    $otherUser = createChurchUser();
    $otherChurch = $otherUser->church;
    createChurchMember(['membership_status' => MembershipStatus::Active->value], $otherChurch);
    createChurchService(['service_date' => now()->subMinutes(30)], $otherChurch, $otherUser);

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('members.total', 1)
            ->where('lastService.service.id', fn ($id): bool => $id !== null)
        );
});

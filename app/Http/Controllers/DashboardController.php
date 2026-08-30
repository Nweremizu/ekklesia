<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\AttendanceStatus;
use App\Enums\MembershipStatus;
use App\Models\Attendance;
use App\Models\ChurchSetting;
use App\Models\Group;
use App\Models\Member;
use App\Models\Service;
use App\Services\Visitors\VisitorPipelineService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    private const int TREND_WEEK_DEFAULT = 7;

    private const int TREND_WEEK_MAX = 12;

    private const int TREND_MONTH_DEFAULT = 6;

    private const int TREND_MONTH_MAX = 12;

    public function index(Request $request): Response
    {
        $timezone = $this->churchTimezone();
        $firstDayOfWeek = $this->firstDayOfWeek();
        $serviceTypeOptions = $this->serviceTypeOptions($request);
        $selectedServiceType = $this->selectedServiceType($request, $serviceTypeOptions);
        $selectedServiceTypeOption = collect($serviceTypeOptions)->firstWhere('value', $selectedServiceType);
        $selectedServiceTypeLabel = is_array($selectedServiceTypeOption)
            ? $selectedServiceTypeOption['label']
            : $selectedServiceType;

        $granularity = $request->string('trend_granularity', 'week')->toString();
        $granularity = in_array($granularity, ['week', 'month'], true) ? $granularity : 'week';

        $defaultCount = $granularity === 'week' ? self::TREND_WEEK_DEFAULT : self::TREND_MONTH_DEFAULT;
        $maxCount = $granularity === 'week' ? self::TREND_WEEK_MAX : self::TREND_MONTH_MAX;
        $count = max(1, min((int) $request->integer('trend_count', $defaultCount), $maxCount));

        return Inertia::render('dashboard', [
            'members' => $this->membershipStats($timezone),
            'lastService' => $this->lastServiceSummary(),
            'attendanceOverviewTrend' => $this->attendanceTrend(
                granularity: $granularity,
                count: $count,
                timezone: $timezone,
                firstDayOfWeek: $firstDayOfWeek,
            ),
            'attendanceTrend' => $this->attendanceTrend(
                granularity: $granularity,
                count: $count,
                timezone: $timezone,
                firstDayOfWeek: $firstDayOfWeek,
                serviceType: $selectedServiceType,
                requireServiceType: true,
            ),
            'attendanceTrendMeta' => [
                'granularity' => $granularity,
                'count' => $count,
                'service_type' => $selectedServiceType,
                'service_type_label' => $selectedServiceTypeLabel,
                'service_type_options' => $serviceTypeOptions,
                'empty_reason' => $selectedServiceType === null ? 'no_service_type' : null,
            ],
            'atRisk' => $this->atRiskMembers(
                weeks: 3,
                timezone: $timezone,
                firstDayOfWeek: $firstDayOfWeek,
                serviceType: $selectedServiceType,
                serviceTypeLabel: $selectedServiceTypeLabel,
            ),
            'upcomingBirthdays' => $this->upcomingBirthdays(days: 7, timezone: $timezone),
            'recentJoiners' => $this->recentJoiners(limit: 6),
            'demographics' => $this->demographics($timezone),
            'groupEngagement' => $this->groupEngagement(limit: 5, timezone: $timezone),
            'visitorPipeline' => fn () => $this->visitorPipelineWidget($request),
        ]);
    }

    /**
     * @return array{total:int,active:int,visitors:int,inactive:int,new_this_month:int,new_last_month:int,delta:int,by_status:array<string,int>}
     */
    private function membershipStats(string $timezone): array
    {
        $byStatus = Member::query()
            ->selectRaw('membership_status, COUNT(*) as total')
            ->groupBy('membership_status')
            ->pluck('total', 'membership_status')
            ->map(fn ($v) => (int) $v)
            ->toArray();

        $total = array_sum($byStatus);
        $monthStart = CarbonImmutable::now($timezone)->startOfMonth();
        $lastMonthStart = $monthStart->subMonth();

        $joinedInRange = fn (CarbonImmutable $start, CarbonImmutable $end) => Member::query()
            ->where(function ($q) use ($start, $end) {
                $q->whereBetween('joined_at', [$start, $end])
                    ->orWhere(function ($q) use ($start, $end) {
                        $q->whereNull('joined_at')->whereBetween('created_at', [$start, $end]);
                    });
            })
            ->count();

        $newThisMonth = $joinedInRange($monthStart, CarbonImmutable::now($timezone));
        $newLastMonth = $joinedInRange($lastMonthStart, $monthStart->subSecond());

        return [
            'total' => $total,
            'active' => $byStatus[MembershipStatus::Active->value] ?? 0,
            'visitors' => $byStatus[MembershipStatus::Visitor->value] ?? 0,
            'inactive' => $byStatus[MembershipStatus::Inactive->value] ?? 0,
            'new_this_month' => $newThisMonth,
            'new_last_month' => $newLastMonth,
            'delta' => $newThisMonth - $newLastMonth,
            'by_status' => $byStatus,
        ];
    }

    /**
     * @return array{service:?array{id:string,name:string,date:string},present:int,late:int,absent:int,total_marked:int,active_members:int,rate:int}
     */
    private function lastServiceSummary(): array
    {
        $service = Service::query()
            ->withCount([
                'attendances as total_marked_count',
                'attendances as present_count' => fn ($query) => $query->where('status', AttendanceStatus::PRESENT->value),
                'attendances as late_count' => fn ($query) => $query->where('status', AttendanceStatus::LATE->value),
                'attendances as absent_count' => fn ($query) => $query->where('status', AttendanceStatus::ABSENT->value),
            ])
            ->latest('service_date')
            ->first();

        $activeMembers = Member::query()->active()->count();

        if (! $service) {
            return [
                'service' => null,
                'present' => 0,
                'late' => 0,
                'absent' => 0,
                'total_marked' => 0,
                'active_members' => $activeMembers,
                'rate' => 0,
            ];
        }

        $present = (int) $service->present_count;
        $late = (int) $service->late_count;
        $absent = (int) $service->absent_count;
        $attending = $present + $late;

        return [
            'service' => [
                'id' => $service->id,
                'name' => $service->name,
                'date' => $service->service_date->toIso8601String(),
            ],
            'present' => $present,
            'late' => $late,
            'absent' => $absent,
            'total_marked' => (int) $service->total_marked_count,
            'active_members' => $activeMembers,
            'rate' => $activeMembers > 0
                ? (int) round(($attending / $activeMembers) * 100)
                : 0,
        ];
    }

    /**
     * @return list<array{period_start:string,label:string,services_count:int,avg_present:int,avg_rate:int}>
     */
    private function attendanceTrend(
        string $granularity,
        int $count,
        string $timezone,
        int $firstDayOfWeek,
        ?string $serviceType = null,
        bool $requireServiceType = false,
    ): array {
        if ($requireServiceType && $serviceType === null) {
            return [];
        }

        $now = CarbonImmutable::now($timezone);
        $activeMembers = Member::query()->active()->count();
        $weekEndDay = ($firstDayOfWeek + 6) % 7;

        /** @var array<string, array{period_start:string,label:string,services_count:int,present_total:int}> $periods */
        $periods = [];
        $rangeStart = null;
        $rangeEnd = null;

        for ($offset = $count - 1; $offset >= 0; $offset--) {
            if ($granularity === 'month') {
                $periodStart = $now->subMonths($offset)->startOfMonth();
                $periodEnd = $periodStart->endOfMonth();
                $label = $periodStart->format('M');
            } else {
                $periodStart = $now->subWeeks($offset)->startOfWeek($firstDayOfWeek);
                $periodEnd = $periodStart->endOfWeek($weekEndDay);
                $label = $periodStart->format('M j');
            }

            $periodKey = $periodStart->toDateString();

            $periods[$periodKey] = [
                'period_start' => $periodStart->toDateString(),
                'label' => $label,
                'services_count' => 0,
                'present_total' => 0,
            ];

            $rangeStart ??= $periodStart;
            $rangeEnd = $periodEnd;
        }

        if ($rangeStart === null || $rangeEnd === null) {
            return [];
        }

        $services = Service::query()
            ->ofType($serviceType)
            ->whereBetween('service_date', [$rangeStart, $rangeEnd])
            ->withCount([
                'attendances as present_count' => fn ($q) => $q->whereIn('status', [
                    AttendanceStatus::PRESENT->value,
                    AttendanceStatus::LATE->value,
                ]),
            ])
            ->get(['id', 'service_date']);

        foreach ($services as $service) {
            $serviceDate = CarbonImmutable::instance($service->service_date)->setTimezone($timezone);

            $periodKey = $granularity === 'month'
                ? $serviceDate->startOfMonth()->toDateString()
                : $serviceDate->startOfWeek($firstDayOfWeek)->toDateString();

            if (! isset($periods[$periodKey])) {
                continue;
            }

            $periods[$periodKey]['services_count']++;
            $periods[$periodKey]['present_total'] += (int) $service->present_count;
        }

        return collect($periods)
            ->map(function (array $period) use ($activeMembers): array {
                $avgPresent = $period['services_count'] > 0
                    ? (int) round($period['present_total'] / $period['services_count'])
                    : 0;

                return [
                    'period_start' => $period['period_start'],
                    'label' => $period['label'],
                    'services_count' => $period['services_count'],
                    'avg_present' => $avgPresent,
                    'avg_rate' => $activeMembers > 0
                        ? (int) round(($avgPresent / $activeMembers) * 100)
                        : 0,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return array{members:list<array{id:string,name:string,photo:string,weeks_missed:int,last_seen:?string}>,reason:'insufficient_services'|'no_service_type'|null,service_type:?string,service_type_label:?string}
     */
    private function atRiskMembers(
        int $weeks,
        string $timezone,
        int $firstDayOfWeek,
        ?string $serviceType,
        ?string $serviceTypeLabel,
    ): array {
        if ($serviceType === null) {
            return [
                'members' => [],
                'reason' => 'no_service_type',
                'service_type' => null,
                'service_type_label' => null,
            ];
        }

        $now = CarbonImmutable::now($timezone);
        $weekEndDay = ($firstDayOfWeek + 6) % 7;

        $weekWindows = collect(range(1, $weeks))->map(fn ($offset) => [
            'start' => $now->subWeeks($offset)->startOfWeek($firstDayOfWeek),
            'end' => $now->subWeeks($offset)->endOfWeek($weekEndDay),
        ]);

        $rangeStart = $weekWindows->min('start');
        $rangeEnd = $weekWindows->max('end');

        if (! $rangeStart instanceof CarbonImmutable || ! $rangeEnd instanceof CarbonImmutable) {
            return [
                'members' => [],
                'reason' => 'insufficient_services',
                'service_type' => $serviceType,
                'service_type_label' => $serviceTypeLabel,
            ];
        }

        $services = Service::query()
            ->ofType($serviceType)
            ->whereBetween('service_date', [$rangeStart, $rangeEnd])
            ->get(['id', 'service_date']);

        $serviceIdsByWeek = $weekWindows->map(fn (array $window): Collection => $services
            ->filter(
                fn (Service $service): bool => $service->service_date->betweenIncluded($window['start'], $window['end'])
            )
            ->pluck('id'));

        if ($serviceIdsByWeek->contains(fn ($ids) => $ids->isEmpty())) {
            return [
                'members' => [],
                'reason' => 'insufficient_services',
                'service_type' => $serviceType,
                'service_type_label' => $serviceTypeLabel,
            ];
        }

        $allServiceIds = $serviceIdsByWeek->flatten()->unique()->values();

        $presentMemberIds = Attendance::query()
            ->whereIn('service_id', $allServiceIds)
            ->whereIn('status', [AttendanceStatus::PRESENT->value, AttendanceStatus::LATE->value])
            ->pluck('member_id')
            ->unique();

        $members = Member::query()
            ->active()
            ->whereNotIn('id', $presentMemberIds)
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->take(8)
            ->get();

        $lastSeenByMember = Attendance::query()
            ->selectRaw('attendance.member_id, MAX(services.service_date) as last_seen')
            ->join('services', 'services.id', '=', 'attendance.service_id')
            ->whereIn('attendance.member_id', $members->pluck('id'))
            ->where('services.service_type', $serviceType)
            ->whereIn('attendance.status', [AttendanceStatus::PRESENT->value, AttendanceStatus::LATE->value])
            ->groupBy('attendance.member_id')
            ->pluck('last_seen', 'attendance.member_id');

        return [
            'members' => $members->map(fn (Member $m) => [
                'id' => $m->id,
                'name' => $m->display_name,
                'photo' => $m->profile_photo_url,
                'weeks_missed' => $weeks,
                'last_seen' => $lastSeenByMember->get($m->id),
            ])->values()->all(),
            'reason' => null,
            'service_type' => $serviceType,
            'service_type_label' => $serviceTypeLabel,
        ];
    }

    /**
     * @return list<array{id:string,name:string,photo:string,date_of_birth:string,turns:int,days_away:int}>
     */
    private function upcomingBirthdays(int $days, string $timezone): array
    {
        $today = CarbonImmutable::today($timezone);

        $windowDates = collect(range(0, $days))
            ->map(fn ($i) => $today->addDays($i))
            ->values();

        $members = Member::query()
            ->whereNotNull('date_of_birth')
            ->where(function ($query) use ($windowDates): void {
                foreach ($windowDates as $index => $date) {
                    $method = $index === 0 ? 'where' : 'orWhere';

                    $query->{$method}(function ($nested) use ($date): void {
                        $nested
                            ->whereMonth('date_of_birth', $date->month)
                            ->whereDay('date_of_birth', $date->day);
                    });
                }
            })
            ->get();

        return $members
            ->map(function (Member $m) use ($today, $windowDates): array {
                $dob = $m->date_of_birth;
                $targetMmdd = $dob->format('m-d');

                $match = $windowDates->first(fn (CarbonImmutable $d) => $d->format('m-d') === $targetMmdd)
                    ?? $today;

                return [
                    'id' => $m->id,
                    'name' => $m->display_name,
                    'photo' => $m->profile_photo_url,
                    'date_of_birth' => $dob->toDateString(),
                    'turns' => $match->year - $dob->year,
                    'days_away' => $today->diffInDays($match, false),
                ];
            })
            ->sortBy('days_away')
            ->values()
            ->all();
    }

    /**
     * @return array :?string,membership_type:string}>
     */
    private function recentJoiners(int $limit): array
    {
        return Member::query()
            ->active()
            ->whereNotNull('joined_at')
            ->latest('joined_at')
            ->take($limit)
            ->get()
            ->map(fn (Member $m) => [
                'id' => $m->id,
                'name' => $m->display_name,
                'photo' => $m->profile_photo_url,
                'joined_at' => $m->joined_at?->toDateString(),
                'membership_type' => $m->membership_type->value,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array{gender:array<string,int>,age_buckets:list<array{range:string,count:int}>,unknown_dob:int}
     */
    private function demographics(string $timezone): array
    {
        $genderCounts = Member::query()
            ->selectRaw('COALESCE(gender, \'unspecified\') as g, COUNT(*) as total')
            ->groupBy('g')
            ->pluck('total', 'g')
            ->map(fn ($v) => (int) $v)
            ->toArray();

        $gender = [
            'female' => (int) ($genderCounts['female'] ?? 0),
            'male' => (int) ($genderCounts['male'] ?? 0),
            'other' => (int) ($genderCounts['other'] ?? 0),
            'unspecified' => (int) ($genderCounts['unspecified'] ?? 0),
        ];

        $today = Carbon::today($timezone);
        $ageBoundaries = [
            '<18' => [null, $today->copy()->subYears(18)],
            '18–29' => [$today->copy()->subYears(29), $today->copy()->subYears(18)],
            '30–44' => [$today->copy()->subYears(44), $today->copy()->subYears(30)],
            '45–64' => [$today->copy()->subYears(64), $today->copy()->subYears(45)],
            '65+' => [null, $today->copy()->subYears(65)],
        ];

        $orderedBuckets = collect($ageBoundaries)
            ->map(function (array $range, string $label) use ($today): array {
                [$minBirthDate, $maxBirthDate] = $range;

                $query = Member::query()->whereNotNull('date_of_birth');

                if ($label === '<18') {
                    $query->where('date_of_birth', '>', $today->copy()->subYears(18));
                } elseif ($label === '65+') {
                    $query->where('date_of_birth', '<=', $today->copy()->subYears(65));
                } else {
                    $query
                        ->where('date_of_birth', '<=', $maxBirthDate)
                        ->where('date_of_birth', '>', $minBirthDate);
                }

                return ['range' => $label, 'count' => $query->count()];
            })
            ->values()
            ->all();

        $unknownDob = Member::query()->whereNull('date_of_birth')->count();

        return [
            'gender' => $gender,
            'age_buckets' => $orderedBuckets,
            'unknown_dob' => $unknownDob,
        ];
    }

    /**
     * @return array{top_by_size:list<array{id:string,name:string,type:string,members_count:int}>,top_by_growth:list<array{id:string,name:string,new_this_month:int}>}
     */
    private function groupEngagement(int $limit, string $timezone): array
    {
        $topBySize = Group::query()
            ->where('is_active', true)
            ->withCount('members')
            ->orderByDesc('members_count')
            ->take($limit)
            ->get()
            ->map(fn (Group $g) => [
                'id' => $g->id,
                'name' => $g->name,
                'type' => $g->type->value,
                'members_count' => (int) $g->members_count,
            ])
            ->values()
            ->all();

        $monthStart = CarbonImmutable::now($timezone)->startOfMonth();

        $topByGrowth = Group::query()
            ->where('is_active', true)
            ->withCount([
                'members as new_this_month' => fn ($q) => $q
                    ->where('group_member.created_at', '>=', $monthStart),
            ])
            ->orderByDesc('new_this_month')
            ->get()
            ->filter(fn (Group $g) => (int) $g->new_this_month > 0)
            ->take(3)
            ->map(fn (Group $g) => [
                'id' => $g->id,
                'name' => $g->name,
                'new_this_month' => (int) $g->new_this_month,
            ])
            ->values()
            ->all();

        return [
            'top_by_size' => $topBySize,
            'top_by_growth' => $topByGrowth,
        ];
    }

    /**
     * @return array{funnel_stats:array<string,int>,needs_follow_up:list<array{id:string,display_name:string,photo:string,pipeline_stage:string,first_visit_at:string|null}>}
     */
    private function visitorPipelineWidget(Request $request): array
    {
        $churchId = $request->user()?->church_id;

        if (! $churchId) {
            return ['funnel_stats' => [], 'needs_follow_up' => []];
        }

        $service = app(VisitorPipelineService::class);

        return [
            'funnel_stats' => $service->funnelStats($churchId),
            'needs_follow_up' => $service->membersNeedingFollowUp($churchId, limit: 5)
                ->map(fn (Member $m) => [
                    'id' => $m->id,
                    'display_name' => $m->display_name,
                    'photo' => $m->profile_photo_url,
                    'pipeline_stage' => $m->pipeline_stage->value,
                    'first_visit_at' => $m->first_visit_at?->toDateString(),
                ])->values()->all(),
        ];
    }

    private function churchTimezone(): string
    {
        return request()->user()?->church?->timezone ?? config('app.timezone', 'UTC');
    }

    private function firstDayOfWeek(): int
    {
        return request()->user()?->church?->resolveSetting()?->first_day_of_week
            ?? ChurchSetting::LOCALIZATION_DEFAULTS['first_day_of_week'];
    }

    /**
     * @return list<array{value:string,label:string}>
     */
    private function serviceTypeOptions(Request $request): array
    {
        $setting = $request->user()?->church?->resolveSetting();
        $templateTypes = collect($setting?->normalizedServiceTemplates() ?? [])
            ->pluck('service_type')
            ->filter(fn (mixed $value): bool => is_string($value) && trim($value) !== '')
            ->map(fn (string $value): string => trim($value))
            ->unique()
            ->values();

        $historicalTypes = Service::query()
            ->whereNotNull('service_type')
            ->where('service_type', '!=', '')
            ->selectRaw('service_type, COUNT(*) as total')
            ->groupBy('service_type')
            ->orderByDesc('total')
            ->pluck('service_type')
            ->map(fn (string $value): string => trim($value))
            ->reject(fn (string $value): bool => $templateTypes->contains($value))
            ->values();

        return $templateTypes
            ->concat($historicalTypes)
            ->unique()
            ->map(fn (string $value): array => [
                'value' => $value,
                'label' => $value,
            ])
            ->values()
            ->all();
    }

    /**
     * @param  list<array{value:string,label:string}>  $serviceTypeOptions
     */
    private function selectedServiceType(Request $request, array $serviceTypeOptions): ?string
    {
        $requestedServiceType = trim($request->string('service_type')->toString());

        if ($requestedServiceType !== '' && collect($serviceTypeOptions)->contains(
            fn (array $option): bool => $option['value'] === $requestedServiceType
        )) {
            return $requestedServiceType;
        }

        return $serviceTypeOptions[0]['value'] ?? null;
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\MembershipStatus;
use App\Http\Requests\AttendanceLockOverrideRequest;
use App\Http\Requests\MarkBulkAttendanceRequest;
use App\Http\Requests\StoreServiceRequest;
use App\Http\Requests\UpdateAttendanceRequest;
use App\Models\Attendance;
use App\Models\ChurchSetting;
use App\Models\Family;
use App\Models\Group;
use App\Models\Member;
use App\Models\Service;
use App\Permissions\Permission;
use App\Services\Attendance\AttendanceLockService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    private const int ROSTER_MEMBER_LIMIT = 1000;

    public function __construct(private readonly AttendanceLockService $attendanceLockService) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Service::class);

        $user = $request->user();
        $settings = $this->attendanceSettings($request);

        $services = Service::query()
            ->select([
                'id',
                'church_id',
                'name',
                'service_type',
                'service_date',
                'service_timezone',
                'attendance_lock_at',
                'attendance_lock_override_until',
                'attendance_lock_override_by',
                'attendance_lock_override_reason',
            ])
            ->with(['attendanceLockOverrideBy:id,name'])
            ->withCount([
                'attendances as present_count' => fn ($q) => $q->whereIn('status', ['present', 'late']),
            ])
            ->orderByDesc('service_date')
            ->limit(100)
            ->get()
            ->map(fn (Service $service): array => $this->servicePayload($service));

        return Inertia::render('app/attendance', [
            'services' => $services,
            'settings' => $settings,
            'can' => [
                'create_service' => $user?->can('create', Service::class) ?? false,
            ],
        ]);
    }

    public function show(Request $request, Service $service): Response
    {
        Gate::authorize('view', $service);

        $user = $request->user();
        $settings = $this->attendanceSettings($request);
        $service->loadMissing([
            'church:id,owner_id,timezone',
            'attendanceLockOverrideBy:id,name',
        ]);

        $members = Member::query()
            ->select([
                'id',
                'first_name',
                'last_name',
                'phone',
                'family_id',
                'membership_status',
                'profile_photo_path',
            ])
            ->whereIn('membership_status', $this->rosterEligibleStatuses())
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->with(['family:id,name', 'groups:id'])
            ->limit(self::ROSTER_MEMBER_LIMIT)
            ->get()
            ->map(fn ($m) => [
                'id' => $m->id,
                'name' => $m->full_name,
                'phone' => $m->phone,
                'family_id' => $m->family_id,
                'family_name' => $m->family?->name,
                'group_ids' => $m->groups->pluck('id')->all(),
                'membership_status' => $m->membership_status->value,
                'photo' => $m->profile_photo_url,
            ]);

        $attendances = Attendance::query()
            ->where('service_id', $service->id)
            ->get()
            ->keyBy('member_id');

        $groups = Group::query()->select(['id', 'name'])->get();
        $families = Family::query()->select(['id', 'name'])->get();
        $lockPayload = $this->attendanceLockService->payload($service);
        $canMark = ($user?->can('mark', $service) ?? false)
            && ! $lockPayload['is_locked'];
        $canOverrideLock = $this->attendanceLockService->canOverride($user, $service)
            && (
                $lockPayload['is_locked']
                || $lockPayload['lock_state'] === 'override'
            );

        return Inertia::render('app/attendance/show', [
            'service' => $this->servicePayload($service),
            'members' => $members,
            'attendances' => $attendances,
            'groups' => $groups,
            'families' => $families,
            'settings' => $settings,
            'stats' => [
                'total' => $members->count(),
                'present' => $attendances->filter(fn ($a) => in_array($a->status->value, ['present', 'late']))->count(),
                'absent' => $members->count() - $attendances->filter(fn ($a) => in_array($a->status->value, ['present', 'late']))->count(),
            ],
            'can' => [
                'mark' => $canMark,
                'update' => ($user?->hasPermission(Permission::ATTENDANCE_UPDATE) ?? false)
                    && ! $lockPayload['is_locked'],
                'override_lock' => $canOverrideLock,
            ],
        ]);
    }

    public function storeService(StoreServiceRequest $request): RedirectResponse
    {
        $service = Service::create([
            ...$request->validated(),
            'church_id' => $request->user()?->church_id,
            'created_by' => $request->user()?->id,
        ]);

        return redirect()->route('attendance.show', $service);
    }

    public function markBulk(MarkBulkAttendanceRequest $request, Service $service): RedirectResponse
    {
        $this->ensureAttendanceEditable($service, $request);

        DB::transaction(function () use ($request, $service) {
            foreach ($request->validated('records') as $record) {
                $status = $record['status'] ?? null;

                if ($status === null) {
                    Attendance::query()
                        ->where('service_id', $service->id)
                        ->where('member_id', $record['member_id'])
                        ->delete();

                    continue;
                }

                Attendance::updateOrCreate(
                    [
                        'service_id' => $service->id,
                        'member_id' => $record['member_id'],
                    ],
                    [
                        'church_id' => $request->user()?->church_id,
                        'status' => $status,
                        'marked_by' => $request->user()?->id,
                    ]
                );
            }
        });

        return back();
    }

    public function update(UpdateAttendanceRequest $request, Service $service, Attendance $attendance): RedirectResponse
    {
        if ($attendance->service_id !== $service->id) {
            abort(404);
        }

        $this->ensureAttendanceEditable($service, $request);

        $attendance->update($request->validated());

        return back();
    }

    public function startLockOverride(AttendanceLockOverrideRequest $request, Service $service): RedirectResponse
    {
        $service->loadMissing('church:id,owner_id,timezone');

        if (! $this->attendanceLockService->canOverride($request->user(), $service)) {
            abort(403);
        }

        $this->attendanceLockService->startOverride(
            $service,
            $request->user(),
            (string) $request->validated('reason'),
            (int) $request->validated('duration_minutes'),
        );

        return back()->with('success', 'Attendance unlocked temporarily for corrections.');
    }

    public function clearLockOverride(Request $request, Service $service): RedirectResponse
    {
        $service->loadMissing('church:id,owner_id,timezone');

        if (! $this->attendanceLockService->canOverride($request->user(), $service)) {
            abort(403);
        }

        $this->attendanceLockService->clearOverride($service);

        return back()->with('success', 'Attendance lock restored.');
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function attendanceSettings(Request $request): array
    {
        $church = $request->user()?->church;
        $setting = $church?->resolveSetting();

        return [
            'services' => [
                'default_service_time' => $setting?->default_service_time?->format('H:i'),
                'service_templates' => $setting?->normalizedServiceTemplates()
                    ?? ChurchSetting::defaultServiceTemplates(),
                'attendance_capture_mode' => $setting?->attendance_capture_mode
                    ?? ChurchSetting::SERVICE_DEFAULTS['attendance_capture_mode'],
                'default_no_show_status' => $setting?->default_no_show_status
                    ?? ChurchSetting::SERVICE_DEFAULTS['default_no_show_status'],
                'checkin_window_before_minutes' => $setting?->checkin_window_before_minutes
                    ?? ChurchSetting::SERVICE_DEFAULTS['checkin_window_before_minutes'],
                'checkin_window_after_minutes' => $setting?->checkin_window_after_minutes
                    ?? ChurchSetting::SERVICE_DEFAULTS['checkin_window_after_minutes'],
            ],
            'localization' => [
                'timezone' => $church?->timezone ?? config('app.timezone', 'UTC'),
                'currency' => $church?->currency ?? 'NGN',
                'date_format' => $setting?->date_format ?? ChurchSetting::LOCALIZATION_DEFAULTS['date_format'],
                'time_format' => $setting?->time_format ?? ChurchSetting::LOCALIZATION_DEFAULTS['time_format'],
                'locale' => $setting?->locale ?? ChurchSetting::LOCALIZATION_DEFAULTS['locale'],
            ],
        ];
    }

    /**
     * @return list<string>
     */
    private function rosterEligibleStatuses(): array
    {
        return [
            MembershipStatus::Active->value,
            MembershipStatus::Inactive->value,
            MembershipStatus::Visitor->value,
            MembershipStatus::Prospect->value,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function servicePayload(Service $service): array
    {
        $lockPayload = $this->attendanceLockService->payload($service);

        return [
            'id' => $service->id,
            'name' => $service->name,
            'service_type' => $service->service_type,
            'service_date' => $service->service_date?->toIso8601String(),
            'present_count' => (int) ($service->present_count ?? 0),
            ...$lockPayload,
        ];
    }

    private function ensureAttendanceEditable(Service $service, Request $request): void
    {
        try {
            $this->attendanceLockService->assertEditable($service, $request->user());
        } catch (ValidationException $exception) {
            throw ValidationException::withMessages([
                'attendance' => $exception->errors()['attendance'][0] ?? 'Attendance for this service is locked.',
            ]);
        }
    }
}

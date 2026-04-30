<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\MembershipStatus;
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
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    private const int ROSTER_MEMBER_LIMIT = 1000;

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Service::class);

        $user = $request->user();
        $settings = $this->attendanceSettings($request);

        $services = Service::query()
            ->withCount([
                'attendances as present_count' => fn ($q) => $q->whereIn('status', ['present', 'late']),
            ])
            ->orderByDesc('service_date')
            ->limit(100)
            ->get();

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

        return Inertia::render('app/attendance/show', [
            'service' => $service,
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
                'mark' => $user?->can('mark', $service) ?? false,
                'update' => $user?->hasPermission(Permission::ATTENDANCE_UPDATE) ?? false,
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

        $attendance->update($request->validated());

        return back();
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private function attendanceSettings(Request $request): array
    {
        $church = $request->user()?->church;
        $setting = $church?->setting()->firstOrCreate([]);

        return [
            'services' => [
                'default_service_time' => $setting?->default_service_time?->format('H:i'),
                'service_templates' => $setting?->normalizedServiceTemplates() ?? ChurchSetting::normalizeServiceTemplates(null),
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
}

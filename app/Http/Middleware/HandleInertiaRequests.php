<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\ChurchSetting;
use Illuminate\Http\Request;
use Inertia\Middleware;
use Override;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    #[Override]
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    #[Override]
    public function share(Request $request): array
    {
        $user = $request->user();
        $church = $user?->church;
        $setting = null;

        if ($church) {
            $setting = $church->resolveSetting();
        }

        $churchSettings = $setting ? [
            'localization' => [
                'date_format' => $setting->date_format ?? ChurchSetting::LOCALIZATION_DEFAULTS['date_format'],
                'time_format' => $setting->time_format ?? ChurchSetting::LOCALIZATION_DEFAULTS['time_format'],
                'first_day_of_week' => $setting->first_day_of_week ?? ChurchSetting::LOCALIZATION_DEFAULTS['first_day_of_week'],
                'locale' => $setting->locale ?? ChurchSetting::LOCALIZATION_DEFAULTS['locale'],
            ],
            'services' => [
                'default_service_time' => $setting->default_service_time?->format('H:i'),
                'attendance_capture_mode' => $setting->attendance_capture_mode ?? ChurchSetting::SERVICE_DEFAULTS['attendance_capture_mode'],
                'default_no_show_status' => $setting->default_no_show_status ?? ChurchSetting::SERVICE_DEFAULTS['default_no_show_status'],
                'checkin_window_before_minutes' => $setting->checkin_window_before_minutes ?? ChurchSetting::SERVICE_DEFAULTS['checkin_window_before_minutes'],
                'checkin_window_after_minutes' => $setting->checkin_window_after_minutes ?? ChurchSetting::SERVICE_DEFAULTS['checkin_window_after_minutes'],
                'late_threshold_minutes' => $setting->late_threshold_minutes ?? ChurchSetting::SERVICE_DEFAULTS['late_threshold_minutes'],
            ],
            'membership' => [
                'default_membership_status' => $setting->default_membership_status ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_status'],
                'default_membership_type' => $setting->default_membership_type ?? ChurchSetting::MEMBERSHIP_DEFAULTS['default_membership_type'],
                'required_member_fields' => $setting->required_member_fields ?? ChurchSetting::MEMBERSHIP_DEFAULTS['required_member_fields'],
                'custom_member_fields' => $setting->custom_member_fields ?? ChurchSetting::MEMBERSHIP_DEFAULTS['custom_member_fields'],
                'family_auto_link' => $setting->family_auto_link ?? ChurchSetting::MEMBERSHIP_DEFAULTS['family_auto_link'],
                'minor_age_cutoff' => $setting->minor_age_cutoff ?? ChurchSetting::MEMBERSHIP_DEFAULTS['minor_age_cutoff'],
                'photo_on_file_required' => $setting->photo_on_file_required ?? ChurchSetting::MEMBERSHIP_DEFAULTS['photo_on_file_required'],
            ],
            'groups' => [
                'default_group_type' => $setting->default_group_type ?? ChurchSetting::GROUP_DEFAULTS['default_group_type'],
                'group_join_approval_required' => $setting->group_join_approval_required ?? ChurchSetting::GROUP_DEFAULTS['group_join_approval_required'],
                'group_max_members' => $setting->group_max_members ?? ChurchSetting::GROUP_DEFAULTS['group_max_members'],
                'group_leader_required' => $setting->group_leader_required ?? ChurchSetting::GROUP_DEFAULTS['group_leader_required'],
                'group_default_meeting_frequency' => $setting->group_default_meeting_frequency ?? ChurchSetting::GROUP_DEFAULTS['group_default_meeting_frequency'],
            ],
        ] : null;

        return array_merge(parent::share($request), [
            'name' => config('app.name'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'status' => $user->status,
                    'email_verified_at' => $user->email_verified_at,
                    'is_church_owner' => $user->isChurchOwner(),
                    'permissions' => $user->role?->permissions ?? [],
                    'role' => $user->role ? [
                        'id' => $user->role->id,
                        'name' => $user->role->name,
                    ] : null,
                    'church' => $church ? [
                        'id' => $church->id,
                        'name' => $church->name,
                        'legal_name' => $church->legal_name,
                        'slug' => $church->slug,
                        'status' => $church->status,
                        'currency' => $church->currency,
                        'timezone' => $church->timezone,
                        'logo_path' => $church->logo_path,
                        'favicon_path' => $church->favicon_path,
                        'brand_primary_color' => $church->brand_primary_color,
                        'settings' => $churchSettings,
                    ] : null,
                ] : null,
            ],

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'status' => fn () => $request->session()->get('status'),
            ],

            'compliance' => [
                'cookie_banner_text' => $setting?->cookie_banner_text,
                'privacy_policy_url' => $setting?->privacy_policy_url,
                'terms_url' => $setting?->terms_url,
            ],

            'features' => [
                'communicationsSettings' => (bool) config('features.communications_settings'),
            ],

        ]);
    }
}

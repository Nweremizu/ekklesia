<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Override;

#[Fillable([
    'church_id',
    'tagline',
    'denomination',
    'founded_date',
    'description',
    'website_url',
    'social_facebook',
    'social_instagram',
    'social_youtube',
    'social_x',
    'date_format',
    'time_format',
    'first_day_of_week',
    'locale',
    'default_service_days',
    'default_service_time',
    'service_templates',
    'auto_create_recurring_services',
    'attendance_capture_mode',
    'default_no_show_status',
    'checkin_window_before_minutes',
    'checkin_window_after_minutes',
    'late_threshold_minutes',
    'require_guest_capture',
    'default_membership_status',
    'default_membership_type',
    'required_member_fields',
    'custom_member_fields',
    'gdpr_consent_text',
    'family_auto_link',
    'minor_age_cutoff',
    'photo_on_file_required',
    'duplicate_merge_strategy',
    'default_group_type',
    'group_directory_public',
    'group_join_approval_required',
    'group_max_members',
    'group_leader_required',
    'group_default_meeting_frequency',
    'invitation_expiry_days',
    'default_invite_role_id',
    'two_person_rule_enabled',
    'mail_from_name',
    'mail_from_email',
    'mail_reply_to',
    'smtp_host',
    'smtp_port',
    'smtp_username',
    'smtp_password',
    'smtp_encryption',
    'sender_domain_verified',
    'sms_sender_id',
    'sms_monthly_cap',
    'push_notifications_enabled',
    'announcement_default_channels',
    'inactive_member_purge_days',
    'audit_log_retention_days',
    'pii_visibility',
    'cookie_banner_text',
    'privacy_policy_url',
    'terms_url',
])]
class ChurchSetting extends Model
{
    use HasUuids;

    public const MEMBER_REQUIRED_FIELD_KEYS = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'date_of_birth',
        'gender',
        'address',
        'family',
    ];

    public const LOCALIZATION_DEFAULTS = [
        'date_format' => 'Y-m-d',
        'time_format' => '24h',
        'first_day_of_week' => 0,
        'locale' => 'en',
    ];

    public const SERVICE_DEFAULTS = [
        'default_service_days' => [],
        'default_service_time' => null,
        'service_templates' => [],
        'auto_create_recurring_services' => false,
        'attendance_capture_mode' => 'roster',
        'default_no_show_status' => 'absent',
        'checkin_window_before_minutes' => 30,
        'checkin_window_after_minutes' => 30,
        'late_threshold_minutes' => 10,
        'require_guest_capture' => false,
    ];

    public const MEMBERSHIP_DEFAULTS = [
        'default_membership_status' => 'visitor',
        'default_membership_type' => 'guest',
        'required_member_fields' => [],
        'custom_member_fields' => [],
        'gdpr_consent_text' => null,
        'family_auto_link' => false,
        'minor_age_cutoff' => 18,
        'photo_on_file_required' => false,
        'duplicate_merge_strategy' => 'strict_email',
    ];

    public const GROUP_DEFAULTS = [
        'default_group_type' => 'small_group',
        'group_directory_public' => false,
        'group_join_approval_required' => true,
        'group_max_members' => null,
        'group_leader_required' => true,
        'group_default_meeting_frequency' => 'weekly',
    ];

    #[Override]
    protected function casts(): array
    {
        return [
            'founded_date' => 'date',
            'default_service_days' => 'array',
            'default_service_time' => 'datetime:H:i',
            'service_templates' => 'array',
            'auto_create_recurring_services' => 'boolean',
            'checkin_window_before_minutes' => 'integer',
            'checkin_window_after_minutes' => 'integer',
            'late_threshold_minutes' => 'integer',
            'require_guest_capture' => 'boolean',
            'required_member_fields' => 'array',
            'custom_member_fields' => 'array',
            'family_auto_link' => 'boolean',
            'minor_age_cutoff' => 'integer',
            'photo_on_file_required' => 'boolean',
            'group_directory_public' => 'boolean',
            'group_join_approval_required' => 'boolean',
            'group_max_members' => 'integer',
            'group_leader_required' => 'boolean',
            'invitation_expiry_days' => 'integer',
            'two_person_rule_enabled' => 'boolean',
            'smtp_port' => 'integer',
            'smtp_password' => 'encrypted',
            'sender_domain_verified' => 'boolean',
            'sms_monthly_cap' => 'integer',
            'push_notifications_enabled' => 'boolean',
            'announcement_default_channels' => 'array',
            'inactive_member_purge_days' => 'integer',
            'audit_log_retention_days' => 'integer',
            'pii_visibility' => 'array',
            'first_day_of_week' => 'integer',
        ];
    }

    public function church(): BelongsTo
    {
        return $this->belongsTo(Church::class);
    }

    /**
     * @return list<array{name:string,service_type:string,day:int,time:string,duration:int}>
     */
    public static function normalizeServiceTemplates(mixed $templates): array
    {
        if (! is_array($templates)) {
            return [];
        }

        return collect($templates)
            ->filter(fn (mixed $template): bool => is_array($template))
            ->map(function (array $template): array {
                $name = trim((string) ($template['name'] ?? ''));
                $serviceType = trim((string) ($template['service_type'] ?? $name));

                return [
                    'name' => $name,
                    'service_type' => $serviceType === '' ? $name : $serviceType,
                    'day' => is_numeric($template['day'] ?? null) ? (int) $template['day'] : 0,
                    'time' => is_string($template['time'] ?? null) && trim($template['time']) !== ''
                        ? trim($template['time'])
                        : '09:00',
                    'duration' => is_numeric($template['duration'] ?? null) ? (int) $template['duration'] : 60,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array{name:string,service_type:string,day:int,time:string,duration:int}>
     */
    public static function defaultServiceTemplates(): array
    {
        return self::normalizeServiceTemplates([
            [
                'name' => 'Sunday Service',
                'service_type' => 'Sunday Worship',
                'day' => 0,
                'time' => '09:00',
                'duration' => 120,
            ],
            [
                'name' => 'Youth Service',
                'service_type' => 'Youth Service',
                'day' => 5,
                'time' => '17:00',
                'duration' => 90,
            ],
            [
                'name' => 'Prayer Meeting',
                'service_type' => 'Prayer Meeting',
                'day' => 3,
                'time' => '18:00',
                'duration' => 60,
            ],
            [
                'name' => 'Bible Study',
                'service_type' => 'Bible Study',
                'day' => 2,
                'time' => '18:00',
                'duration' => 75,
            ],
            [
                'name' => 'Special Service',
                'service_type' => 'Special Service',
                'day' => 0,
                'time' => '10:00',
                'duration' => 120,
            ],
        ]);
    }

    /**
     * @return array{default_service_time:string,service_templates:list<array{name:string,service_type:string,day:int,time:string,duration:int}>}
     */
    public static function defaultServiceConfiguration(): array
    {
        return [
            'default_service_time' => '1970-01-01 09:00:00',
            'service_templates' => self::defaultServiceTemplates(),
        ];
    }

    /**
     * @return list<array{name:string,service_type:string,day:int,time:string,duration:int}>
     */
    public function normalizedServiceTemplates(): array
    {
        return self::normalizeServiceTemplates($this->service_templates);
    }
}

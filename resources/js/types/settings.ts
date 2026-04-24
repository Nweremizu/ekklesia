export type CustomMemberField = {
    key: string;
    label: string;
    type: "text" | "number" | "date" | "select" | "boolean";
    required: boolean;
    options?: string[];
};

export type ServiceTemplate = {
    name: string;
    service_type: string;
    day: number;
    time: string;
    duration: number;
};

export type PiiVisibility = {
    field: string;
    roles: string[];
};

export type ChurchSetting = {
    id: string;
    church_id: string;

    tagline: string | null;
    denomination: string | null;
    founded_date: string | null;
    description: string | null;
    website_url: string | null;
    social_facebook: string | null;
    social_instagram: string | null;
    social_youtube: string | null;
    social_x: string | null;

    date_format: string;
    time_format: "12h" | "24h";
    first_day_of_week: number;
    locale: string;

    default_service_days: number[] | null;
    default_service_time: string | null;
    service_templates: ServiceTemplate[] | null;
    auto_create_recurring_services: boolean;
    attendance_capture_mode: "self_checkin" | "qr" | "roster";
    default_no_show_status: string | null;
    checkin_window_before_minutes: number;
    checkin_window_after_minutes: number;
    late_threshold_minutes: number;
    require_guest_capture: boolean;

    default_membership_status: string;
    default_membership_type: string;
    required_member_fields: string[] | null;
    custom_member_fields: CustomMemberField[] | null;
    gdpr_consent_text: string | null;
    family_auto_link: boolean;
    minor_age_cutoff: number;
    photo_on_file_required: boolean;
    duplicate_merge_strategy: "strict_email" | "fuzzy_name_dob";

    default_group_type: string;
    group_directory_public: boolean;
    group_join_approval_required: boolean;
    group_max_members: number | null;
    group_leader_required: boolean;
    group_default_meeting_frequency: "weekly" | "biweekly" | "monthly" | "none";

    invitation_expiry_days: number;
    default_invite_role_id: string | null;
    two_person_rule_enabled: boolean;

    mail_from_name: string | null;
    mail_from_email: string | null;
    mail_reply_to: string | null;
    smtp_host: string | null;
    smtp_port: number | null;
    smtp_username: string | null;
    smtp_password_set?: boolean;
    smtp_encryption: "tls" | "ssl" | "none" | null;
    sender_domain_verified: boolean;
    sms_sender_id: string | null;
    sms_monthly_cap: number | null;
    push_notifications_enabled: boolean;
    announcement_default_channels: string[] | null;

    inactive_member_purge_days: number;
    audit_log_retention_days: number;
    pii_visibility: PiiVisibility[] | null;
    cookie_banner_text: string | null;
    privacy_policy_url: string | null;
    terms_url: string | null;
};

export type ChurchSettingChurchFields = {
    id: string;
    name: string;
    legal_name: string | null;
    slug: string;
    email: string | null;
    phone: string | null;
    timezone: string;
    currency: string;
    country: string | null;
    state: string | null;
    city: string | null;
    address: string | null;
    postal_code: string | null;
    latitude: number | null;
    longitude: number | null;
    logo_path: string | null;
    logo_url: string | null;
    favicon_path: string | null;
    favicon_url: string | null;
    cover_image_path: string | null;
    cover_image_url: string | null;
    brand_primary_color: string | null;
    brand_secondary_color: string | null;
    status: string;
};

export type LocalizationSettingsData = Pick<
    ChurchSettingChurchFields,
    | "country"
    | "state"
    | "city"
    | "address"
    | "postal_code"
    | "latitude"
    | "longitude"
    | "timezone"
    | "currency"
> &
    Pick<
        ChurchSetting,
        "date_format" | "time_format" | "first_day_of_week" | "locale"
    >;

export type ServiceSettingsData = Pick<
    ChurchSetting,
    | "default_service_days"
    | "default_service_time"
    | "service_templates"
    | "auto_create_recurring_services"
    | "attendance_capture_mode"
    | "default_no_show_status"
    | "checkin_window_before_minutes"
    | "checkin_window_after_minutes"
    | "late_threshold_minutes"
    | "require_guest_capture"
>;

export type MembershipSettingsData = Pick<
    ChurchSetting,
    | "default_membership_status"
    | "default_membership_type"
    | "required_member_fields"
    | "custom_member_fields"
    | "gdpr_consent_text"
    | "family_auto_link"
    | "minor_age_cutoff"
    | "photo_on_file_required"
    | "duplicate_merge_strategy"
>;

export type GroupSettingsData = Pick<
    ChurchSetting,
    | "default_group_type"
    | "group_directory_public"
    | "group_join_approval_required"
    | "group_max_members"
    | "group_leader_required"
    | "group_default_meeting_frequency"
>;

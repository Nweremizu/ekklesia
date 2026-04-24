<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('church_settings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('church_id')
                ->unique()
                ->constrained('churches')
                ->cascadeOnDelete();

            // Section 1 — Organization profile overflow
            $table->string('tagline')->nullable();
            $table->string('denomination', 120)->nullable();
            $table->date('founded_date')->nullable();
            $table->text('description')->nullable();
            $table->string('website_url')->nullable();
            $table->string('social_facebook')->nullable();
            $table->string('social_instagram')->nullable();
            $table->string('social_youtube')->nullable();
            $table->string('social_x')->nullable();

            // Section 2 — Localization overflow
            $table->string('date_format')->default('Y-m-d');
            $table->string('time_format')->default('24h');
            $table->unsignedTinyInteger('first_day_of_week')->default(0);
            $table->string('locale')->default('en');

            // Section 3 — Service & attendance defaults
            $table->json('default_service_days')->nullable();
            $table->time('default_service_time')->nullable();
            $table->json('service_templates')->nullable();
            $table->boolean('auto_create_recurring_services')->default(false);
            $table->string('attendance_capture_mode')->default('roster');
            $table->string('default_no_show_status')->default('absent');
            $table->unsignedSmallInteger('checkin_window_before_minutes')->default(30);
            $table->unsignedSmallInteger('checkin_window_after_minutes')->default(30);
            $table->unsignedSmallInteger('late_threshold_minutes')->default(10);
            $table->boolean('require_guest_capture')->default(false);

            // Section 4 — Membership defaults
            $table->string('default_membership_status')->default('visitor');
            $table->string('default_membership_type')->default('guest');
            $table->json('required_member_fields')->nullable();
            $table->json('custom_member_fields')->nullable();
            $table->text('gdpr_consent_text')->nullable();
            $table->boolean('family_auto_link')->default(false);
            $table->unsignedTinyInteger('minor_age_cutoff')->default(18);
            $table->boolean('photo_on_file_required')->default(false);
            $table->string('duplicate_merge_strategy')->default('strict_email');

            // Section 5 — Groups defaults
            $table->string('default_group_type')->default('small_group');
            $table->boolean('group_directory_public')->default(false);
            $table->boolean('group_join_approval_required')->default(true);
            $table->unsignedInteger('group_max_members')->nullable();
            $table->boolean('group_leader_required')->default(true);
            $table->string('group_default_meeting_frequency')->default('weekly');

            // Section 6 — Invitations & security
            $table->unsignedSmallInteger('invitation_expiry_days')->default(7);
            $table->foreignUuid('default_invite_role_id')
                ->nullable()
                ->constrained('roles')
                ->nullOnDelete();
            $table->boolean('two_person_rule_enabled')->default(false);

            // Section 7 — Communications
            $table->string('mail_from_name')->nullable();
            $table->string('mail_from_email')->nullable();
            $table->string('mail_reply_to')->nullable();
            $table->string('smtp_host')->nullable();
            $table->unsignedSmallInteger('smtp_port')->nullable();
            $table->string('smtp_username')->nullable();
            $table->text('smtp_password')->nullable();
            $table->string('smtp_encryption')->nullable();
            $table->boolean('sender_domain_verified')->default(false);
            $table->string('sms_sender_id', 11)->nullable();
            $table->unsignedInteger('sms_monthly_cap')->nullable();
            $table->boolean('push_notifications_enabled')->default(true);
            $table->json('announcement_default_channels')->nullable();

            // Section 8 — Privacy, compliance & data
            $table->unsignedInteger('inactive_member_purge_days')->nullable();
            $table->unsignedInteger('audit_log_retention_days')->default(365);
            $table->json('pii_visibility')->nullable();
            $table->text('cookie_banner_text')->nullable();
            $table->string('privacy_policy_url')->nullable();
            $table->string('terms_url')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('church_settings');
    }
};

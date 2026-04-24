<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('members', function (Blueprint $table) {
            $table->uuid('id')->primary();

            // ── Tenant + Account Link ──────────────────────────────────
            $table->foreignUuid('church_id')->constrained()->cascadeOnDelete();

            // Optional: linked system login account
            $table->foreignUuid('user_id')
                ->nullable()
                ->unique() // one member profile per user account
                ->constrained('users')
                ->nullOnDelete();

            // Optional: family grouping
            $table->foreignUuid('family_id')
                ->nullable()
                ->constrained('families')
                ->nullOnDelete();

            // Who added this record (staff/admin user)
            $table->foreignUuid('added_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // ── Church Record Number ───────────────────────────────────
            // e.g. "MBR-00142", unique per church
            $table->string('member_number')->nullable();

            // ── Personal Identity ──────────────────────────────────────
            $table->string('first_name');
            $table->string('last_name');
            $table->string('middle_name')->nullable();
            $table->string('gender')->nullable();           // male | female | other
            $table->date('date_of_birth')->nullable();
            $table->string('profile_photo_path')->nullable();

            // ── Social / Occupation ────────────────────────────────────
            $table->string('marital_status')->nullable();   // single | married | widowed | divorced | separated
            $table->string('occupation')->nullable();
            $table->string('employer')->nullable();

            // ── Contact ───────────────────────────────────────────────
            $table->string('email')->nullable();            // personal contact (may differ from user.email)
            $table->string('phone')->nullable();
            $table->string('phone_secondary')->nullable();
            $table->string('address')->nullable();
            $table->string('city')->nullable();
            $table->string('state')->nullable();
            $table->string('country')->nullable();

            // ── Church Membership ──────────────────────────────────────
            // Status: active | inactive | visitor | prospect | transferred | deceased
            $table->string('membership_status')->default('visitor');
            // Type: full | associate | child | guest
            $table->string('membership_type')->default('guest');

            $table->date('joined_at')->nullable();          // formal membership date
            $table->date('baptism_date')->nullable();
            $table->string('baptism_type')->nullable();     // infant | believer | none
            $table->date('salvation_date')->nullable();
            $table->string('previous_church')->nullable();

            // ── Emergency Contact ──────────────────────────────────────
            $table->string('emergency_contact_name')->nullable();
            $table->string('emergency_contact_phone')->nullable();
            $table->string('emergency_contact_relationship')->nullable();

            // ── Soft Delete ────────────────────────────────────────────
            $table->softDeletes();
            $table->timestamps();

            // ── Indexes ───────────────────────────────────────────────
            $table->unique(['church_id', 'member_number']);  // scoped unique member number
            $table->index('church_id');
            $table->index('user_id');
            $table->index('family_id');
            $table->index('membership_status');
            $table->index('membership_type');
            $table->index(['church_id', 'membership_status']); // common filter combo
            $table->index(['last_name', 'first_name']);        // name search
            $table->index('created_at');
        });

        // Now that members table exists, add the FK on families
        Schema::table('families', function (Blueprint $table) {
            // head_id FK was deferred — nothing needed, it was already added nullable
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('members');
    }
};

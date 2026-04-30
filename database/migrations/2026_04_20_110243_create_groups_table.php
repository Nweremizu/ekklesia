<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('groups', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('church_id')->constrained()->cascadeOnDelete();

            $table->string('name');
            // ministry | department | small_group | choir | youth | children | cell | other
            $table->string('type')->default('ministry');
            $table->text('description')->nullable();

            // Group leader (a member, not necessarily a user)
            $table->foreignUuid('leader_id')
                ->nullable()
                ->constrained('members')
                ->nullOnDelete();

            // Hierarchy: a group can have a parent (e.g. "Choir" under "Worship Ministry")
            // Self-reference deferred to Schema::table block to avoid PostgreSQL constraint issues
            $table->foreignUuid('parent_group_id')->nullable();

            $table->boolean('is_active')->default(true);

            // Meeting schedule
            $table->string('meeting_day')->nullable();      // Monday, Tuesday, etc.
            $table->time('meeting_time')->nullable();
            $table->string('meeting_location')->nullable();

            $table->timestamps();

            $table->index('church_id');
            $table->index('type');
            $table->index('is_active');
            $table->index('leader_id');
            $table->index('parent_group_id');
        });

        // Defer self-reference FK to ensure table exists before constraint
        Schema::table('groups', function (Blueprint $table) {
            $table->foreign('parent_group_id')
                ->references('id')
                ->on('groups')
                ->nullOnDelete();
        });

        // ── Pivot: members <-> groups ──────────────────────────────────
        Schema::create('group_member', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('group_id')->constrained('groups')->cascadeOnDelete();
            $table->foreignUuid('member_id')->constrained('members')->cascadeOnDelete();

            // leader | co_leader | secretary | coordinator | member
            $table->string('role')->default('member');

            $table->date('joined_at')->nullable();
            $table->date('left_at')->nullable(); // null = still active in group

            $table->timestamps();

            // A member can only be in a group once (active)
            $table->unique(['group_id', 'member_id']);
            $table->index('group_id');
            $table->index('member_id');
            $table->index('role');
        });
    }

    public function down(): void
    {
        Schema::table('groups', function (Blueprint $table) {
            $table->dropForeign(['parent_group_id']);
        });

        Schema::dropIfExists('group_member');
        Schema::dropIfExists('groups');
    }
};

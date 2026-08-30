<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('follow_ups', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('church_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('member_id')->constrained('members')->cascadeOnDelete();

            $table->foreignUuid('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignUuid('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignUuid('completed_by')->nullable()->constrained('users')->nullOnDelete();

            // phone_call | home_visit | email | text_message | in_person | other
            $table->string('type');
            // low | normal | high | urgent
            $table->string('priority')->default('normal');
            // pending | in_progress | completed | cancelled | no_response
            $table->string('status')->default('pending');

            $table->string('subject')->nullable();
            $table->text('notes')->nullable();
            $table->text('outcome_notes')->nullable();

            $table->date('due_date')->nullable();
            $table->dateTime('completed_at')->nullable();

            // Snapshot of the member's pipeline stage when this task was created
            $table->string('pipeline_stage_at_creation')->nullable();

            $table->softDeletes();
            $table->timestamps();

            $table->index(['church_id', 'status'], 'follow_ups_church_status_index');
            $table->index(['church_id', 'assigned_to'], 'follow_ups_church_assigned_index');
            $table->index(['church_id', 'due_date'], 'follow_ups_church_due_date_index');
            $table->index('member_id');
            $table->index('due_date');
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('follow_ups');
    }
};

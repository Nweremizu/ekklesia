<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->string('pipeline_stage')->nullable()->after('membership_type');
            $table->date('first_visit_at')->nullable()->after('pipeline_stage');
            $table->unsignedInteger('visit_count_override')->nullable()->after('first_visit_at');
            $table->string('referral_source')->nullable()->after('visit_count_override');
            $table->string('referral_source_detail')->nullable()->after('referral_source');
            $table->date('last_follow_up_at')->nullable()->after('referral_source_detail');
            $table->string('pipeline_stage_suggestion')->nullable()->after('last_follow_up_at');

            $table->index(['church_id', 'pipeline_stage'], 'members_church_pipeline_stage_index');
            $table->index('first_visit_at');
            $table->index('referral_source');
        });
    }

    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->dropIndex('members_church_pipeline_stage_index');
            $table->dropIndex(['first_visit_at']);
            $table->dropIndex(['referral_source']);

            $table->dropColumn([
                'pipeline_stage',
                'first_visit_at',
                'visit_count_override',
                'referral_source',
                'referral_source_detail',
                'last_follow_up_at',
                'pipeline_stage_suggestion',
            ]);
        });
    }
};

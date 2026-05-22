<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->index(['church_id', 'last_name', 'first_name'], 'members_church_name_index');
        });

        Schema::table('families', function (Blueprint $table) {
            $table->index(['church_id', 'is_archived', 'name'], 'families_church_archived_name_index');
        });

        Schema::table('groups', function (Blueprint $table) {
            $table->index(['church_id', 'name'], 'groups_church_name_index');
        });

        Schema::table('services', function (Blueprint $table) {
            $table->index(['church_id', 'service_date'], 'services_church_service_date_index');
        });

        Schema::table('attendance', function (Blueprint $table) {
            $table->index(['service_id', 'status'], 'attendance_service_status_index');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('members', function (Blueprint $table) {
            $table->dropIndex('members_church_name_index');
        });

        Schema::table('families', function (Blueprint $table) {
            $table->dropIndex('families_church_archived_name_index');
        });

        Schema::table('groups', function (Blueprint $table) {
            $table->dropIndex('groups_church_name_index');
        });

        Schema::table('services', function (Blueprint $table) {
            $table->dropIndex('services_church_service_date_index');
        });

        Schema::table('attendance', function (Blueprint $table) {
            $table->dropIndex('attendance_service_status_index');
        });
    }
};

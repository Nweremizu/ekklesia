<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('service_type')->nullable()->after('name');
            $table->index('service_type');
            $table->index(['church_id', 'service_type', 'service_date'], 'services_church_type_date_index');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropIndex('services_church_type_date_index');
            $table->dropIndex(['service_type']);
            $table->dropColumn('service_type');
        });
    }
};

<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->string('service_timezone', 64)
                ->nullable()
                ->after('service_date');
            $table->dateTime('attendance_lock_at')
                ->nullable()
                ->after('service_timezone')
                ->index();
            $table->dateTime('attendance_lock_override_until')
                ->nullable()
                ->after('attendance_lock_at');
            $table->foreignUuid('attendance_lock_override_by')
                ->nullable()
                ->after('attendance_lock_override_until')
                ->constrained('users')
                ->nullOnDelete();
            $table->text('attendance_lock_override_reason')
                ->nullable()
                ->after('attendance_lock_override_by');
        });
    }

    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            $table->dropConstrainedForeignId('attendance_lock_override_by');
            $table->dropIndex('services_attendance_lock_at_index');
            $table->dropColumn([
                'service_timezone',
                'attendance_lock_at',
                'attendance_lock_override_until',
                'attendance_lock_override_reason',
            ]);
        });
    }
};

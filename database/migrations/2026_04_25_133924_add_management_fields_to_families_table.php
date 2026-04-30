<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('families', function (Blueprint $table) {
            $table->string('preferred_salutation')->nullable()->after('name');
            $table->string('primary_phone')->nullable()->after('preferred_salutation');
            $table->string('primary_email')->nullable()->after('primary_phone');
            $table->string('address_line_one')->nullable()->after('primary_email');
            $table->string('address_line_two')->nullable()->after('address_line_one');
            $table->string('city')->nullable()->after('address_line_two');
            $table->string('state')->nullable()->after('city');
            $table->string('country')->nullable()->after('state');
            $table->text('notes')->nullable()->after('country');
            $table->json('tags')->nullable()->after('notes');
            $table->boolean('is_archived')->default(false)->after('tags');
            $table->timestamp('archived_at')->nullable()->after('is_archived');
            $table->foreignUuid('archived_by')
                ->nullable()
                ->after('archived_at')
                ->constrained('users')
                ->nullOnDelete();

            $table->index(['is_archived', 'name']);
            $table->index('state');
        });
    }

    public function down(): void
    {
        Schema::table('families', function (Blueprint $table) {
            $table->dropConstrainedForeignId('archived_by');
            $table->dropIndex(['is_archived', 'name']);
            $table->dropIndex(['state']);
            $table->dropColumn([
                'preferred_salutation',
                'primary_phone',
                'primary_email',
                'address_line_one',
                'address_line_two',
                'city',
                'state',
                'country',
                'notes',
                'tags',
                'is_archived',
                'archived_at',
            ]);
        });
    }
};

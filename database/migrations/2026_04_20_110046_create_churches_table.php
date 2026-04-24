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
        Schema::create('churches', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('owner_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Basic identity
            $table->string('name');
            $table->string('slug')->unique();

            // Contact info
            $table->string('email')->nullable();
            $table->string('phone')->nullable();

            // Location
            $table->string('country')->nullable();
            $table->string('state')->nullable();
            $table->string('city')->nullable();
            $table->string('address')->nullable();

            // System configuration
            $table->string('timezone')->default('UTC');
            $table->string('currency')->default('NGN');

            // Church size / optional analytics
            $table->integer('member_count')->default(0)->nullable();

            $table->string('status')->default('trial');
            $table->timestamps();

            // Performance
            $table->index('slug');
            $table->index('status');
        });

        // Update the user to reference the church
        Schema::table('users', function (Blueprint $table) {
            // Multi-tenant support (church owner)
            $table->foreignUuid('church_id')->nullable()->constrained()->cascadeOnDelete();
            $table->index('church_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['church_id']);
            $table->dropIndex(['church_id']);
            $table->dropColumn('church_id');
        });
        Schema::dropIfExists('churches');
    }
};

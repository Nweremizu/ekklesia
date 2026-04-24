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
        Schema::create('roles', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('church_id')->constrained('churches')->cascadeOnDelete();
            $table->string('name');
            $table->string('description')->nullable();

            // System roles cannot be deleted
            $table->boolean('is_system')->default(false);
            $table->json('permissions')->nullable()->after('is_system'); // after function is used to add the column after the is_system column
            $table->timestamps();

            // Prevent duplicate roles per church
            $table->unique(['church_id', 'name']);

            // Performance
            $table->index('church_id');
        });

        // Update the user's table to reference roles
        Schema::table('users', function (Blueprint $table) {
            // Role system
            $table->foreignUuid('role_id')->nullable()->constrained()->nullOnDelete();
            $table->index('role_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropForeign(['role_id']);
            $table->dropIndex(['role_id']);
            $table->dropColumn('role_id');
        });
        Schema::dropIfExists('roles');
    }
};

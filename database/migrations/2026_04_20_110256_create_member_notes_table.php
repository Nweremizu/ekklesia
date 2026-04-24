<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('member_notes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('church_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('member_id')->constrained('members')->cascadeOnDelete();

            // The staff/admin who wrote the note
            $table->foreignUuid('author_id')->constrained('users')->cascadeOnDelete();

            // general | pastoral | prayer_request | follow_up | counselling
            $table->string('type')->default('general');
            $table->text('content');

            // Private notes: only visible to owner + admins with 'notes.view_private' permission
            $table->boolean('is_private')->default(false);

            $table->softDeletes();
            $table->timestamps();

            $table->index('church_id');
            $table->index('member_id');
            $table->index('author_id');
            $table->index('type');
            $table->index('is_private');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('member_notes');
    }
};

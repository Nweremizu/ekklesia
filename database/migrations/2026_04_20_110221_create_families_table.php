<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('families', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('church_id')->constrained()->cascadeOnDelete();

            $table->string('name'); // e.g. "The Adeyemi Family"

            // Set after first member is created — nullable to avoid circular FK issue
            $table->foreignUuid('head_id')
                ->nullable()
                ->constrained('members')
                ->nullOnDelete();

            $table->timestamps();

            $table->index('church_id');
            $table->index('head_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('families');
    }
};

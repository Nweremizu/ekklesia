<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('church_slug_redirects', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('church_id')
                ->constrained('churches')
                ->cascadeOnDelete();
            $table->string('old_slug')->unique();
            $table->timestamp('redirected_at');
            $table->timestamps();

            $table->index('church_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('church_slug_redirects');
    }
};

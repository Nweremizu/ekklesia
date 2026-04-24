<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('church_email_templates', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('church_id')
                ->constrained('churches')
                ->cascadeOnDelete();
            $table->string('key');
            $table->string('subject');
            $table->longText('body_html');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->unique(['church_id', 'key']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('church_email_templates');
    }
};

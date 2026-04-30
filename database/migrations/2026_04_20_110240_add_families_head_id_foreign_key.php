<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Add the head_id foreign key to families table.
     * This is deferred to a separate migration so the constraint can reference
     * the members table which is created in a later migration.
     */
    public function up(): void
    {
        Schema::table('families', function (Blueprint $table) {
            $table->foreign('head_id')
                ->references('id')
                ->on('members')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('families', function (Blueprint $table) {
            $table->dropForeign(['head_id']);
        });
    }
};

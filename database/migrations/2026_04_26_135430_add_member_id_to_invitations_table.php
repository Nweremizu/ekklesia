<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->foreignUuid('member_id')
                ->nullable()
                ->after('church_id')
                ->constrained('members')
                ->nullOnDelete();

            $table->index(['church_id', 'member_id', 'accepted_at']);
            $table->index(['church_id', 'email', 'accepted_at']);
        });
    }

    public function down(): void
    {
        Schema::table('invitations', function (Blueprint $table) {
            $table->dropIndex('invitations_church_id_member_id_accepted_at_index');
            $table->dropIndex('invitations_church_id_email_accepted_at_index');
            $table->dropConstrainedForeignId('member_id');
        });
    }
};

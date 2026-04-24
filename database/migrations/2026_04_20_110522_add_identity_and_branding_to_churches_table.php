<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('churches', function (Blueprint $table) {
            $table->string('legal_name')->nullable()->after('name');

            $table->string('logo_path')->nullable()->after('address');
            $table->string('favicon_path')->nullable()->after('logo_path');
            $table->string('cover_image_path')->nullable()->after('favicon_path');
            $table->string('brand_primary_color', 7)->nullable()->after('cover_image_path');
            $table->string('brand_secondary_color', 7)->nullable()->after('brand_primary_color');

            $table->string('postal_code')->nullable()->after('city');
            $table->decimal('latitude', 10, 7)->nullable()->after('postal_code');
            $table->decimal('longitude', 10, 7)->nullable()->after('latitude');

            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::table('churches', function (Blueprint $table) {
            $table->dropSoftDeletes();

            $table->dropColumn([
                'legal_name',
                'logo_path',
                'favicon_path',
                'cover_image_path',
                'brand_primary_color',
                'brand_secondary_color',
                'postal_code',
                'latitude',
                'longitude',
            ]);
        });
    }
};

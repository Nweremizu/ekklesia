<?php

declare(strict_types=1);

namespace App\Observers;

use App\Models\Church;
use App\Models\ChurchSetting;
use App\Permissions\DefaultRoles;
use Database\Seeders\ChurchEmailTemplateSeeder;

class ChurchObserver
{
    /**
     * Bootstrap a newly created church: seed default roles, create its
     * settings row, and seed default email templates.
     */
    public function created(Church $church): void
    {
        DefaultRoles::seedFor($church);

        $church->setting()->create([
            ...ChurchSetting::defaultServiceConfiguration(),
        ]);

        app(ChurchEmailTemplateSeeder::class)->seedFor($church);
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Enums\TimeFormat;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateLocalizationSettingsRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class LocalizationSettingsController extends Controller
{
    private const array CHURCH_FIELDS = ['timezone', 'currency'];

    private const array SETTING_FIELDS = [
        'date_format', 'time_format', 'first_day_of_week', 'locale',
    ];

    public function edit(Request $request): Response
    {
        $church = $request->user()->church;
        Gate::authorize('view', $church);

        $church->loadMissing('setting');

        return Inertia::render('app/settings/localization/edit', [
            'localization' => [
                'country' => $church->country,
                'state' => $church->state,
                'city' => $church->city,
                'address' => $church->address,
                'postal_code' => $church->postal_code,
                'latitude' => $church->latitude,
                'longitude' => $church->longitude,
                'timezone' => $church->timezone,
                'currency' => $church->currency,
                'date_format' => $church->setting?->date_format ?? 'Y-m-d',
                'time_format' => $church->setting?->time_format ?? TimeFormat::TwentyFourHour->value,
                'first_day_of_week' => $church->setting?->first_day_of_week ?? 0,
                'locale' => $church->setting?->locale ?? 'en',
            ],
            'timezones' => timezone_identifiers_list(),
            'timeFormats' => TimeFormat::values(),
        ]);
    }

    public function update(UpdateLocalizationSettingsRequest $request): RedirectResponse
    {
        $church = $request->user()->church;
        Gate::authorize('update', $church);

        $validated = $request->validated();

        $churchAttrs = array_intersect_key($validated, array_flip(self::CHURCH_FIELDS));
        $settingAttrs = array_intersect_key($validated, array_flip(self::SETTING_FIELDS));

        DB::transaction(function () use ($church, $churchAttrs, $settingAttrs) {
            $church->fill($churchAttrs)->save();

            $church->setting()->updateOrCreate(
                ['church_id' => $church->getKey()],
                $settingAttrs,
            );
        });

        return back()->with('success', 'Localization updated.');
    }
}

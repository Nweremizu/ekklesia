<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateOrganizationSettingsRequest;
use App\Services\Settings\ChurchAssetService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class OrganizationSettingsController extends Controller
{
    private const array CHURCH_TEXT_FIELDS = [
        'name',
        'legal_name',
        'email',
        'phone',
    ];

    private const array SETTING_FIELDS = [
        'tagline',
        'denomination',
        'founded_date',
        'description',
        'website_url',
        'social_facebook',
        'social_instagram',
        'social_youtube',
        'social_x',
    ];

    public function __construct(private readonly ChurchAssetService $assets) {}

    public function edit(Request $request): Response
    {
        $church = $request->user()->church;
        Gate::authorize('view', $church);

        $church->loadMissing('setting');

        return Inertia::render('app/settings/organization/edit', [
            'organization' => [
                'name' => $church->name,
                'legal_name' => $church->legal_name,
                'email' => $church->email,
                'phone' => $church->phone,

                'logo_path' => $church->logo_path,
                'logo_url' => $church->logo_url,

                'tagline' => $church->setting?->tagline,
                'denomination' => $church->setting?->denomination,
                'founded_date' => $church->setting?->founded_date?->toDateString(),
                'description' => $church->setting?->description,
                'website_url' => $church->setting?->website_url,
                'social_facebook' => $church->setting?->social_facebook,
                'social_instagram' => $church->setting?->social_instagram,
                'social_youtube' => $church->setting?->social_youtube,
                'social_x' => $church->setting?->social_x,
            ],
        ]);
    }

    public function update(UpdateOrganizationSettingsRequest $request): RedirectResponse
    {
        $church = $request->user()->church;
        Gate::authorize('update', $church);

        $validated = $request->validated();

        $churchAttrs = $this->pick($validated, self::CHURCH_TEXT_FIELDS);
        $settingAttrs = $this->pick($validated, self::SETTING_FIELDS);

        $oldAssetPaths = [];

        DB::transaction(function () use (
            $request,
            $church,
            $churchAttrs,
            $settingAttrs,
            &$oldAssetPaths
        ) {
            $church->loadMissing('setting');

            foreach ($this->assetKinds() as $field => [$column, $removeKey]) {
                if ($request->boolean($removeKey) && $church->{$column}) {
                    $oldAssetPaths[] = $church->{$column};
                    $churchAttrs[$column] = null;
                }

                if ($request->hasFile($field)) {
                    if ($church->{$column}) {
                        $oldAssetPaths[] = $church->{$column};
                    }
                    $churchAttrs[$column] = $this->assets->store(
                        $request->file($field),
                        $church,
                        $field,
                    );
                }
            }

            $church->fill($churchAttrs)->save();

            if ($settingAttrs !== []) {
                $church->setting()->updateOrCreate(
                    ['church_id' => $church->getKey()],
                    $settingAttrs,
                );
            }
        });

        foreach ($oldAssetPaths as $path) {
            $this->assets->delete($path);
        }

        return back()->with('success', 'Organization profile updated.');
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array<int, string>  $keys
     * @return array<string, mixed>
     */
    private function pick(array $data, array $keys): array
    {
        return array_intersect_key($data, array_flip($keys));
    }

    /**
     * Map of upload field → [db column, remove flag].
     *
     * @return array<string, array{0: string, 1: string}>
     */
    private function assetKinds(): array
    {
        return [
            'logo' => ['logo_path', 'remove_logo'],
        ];
    }
}

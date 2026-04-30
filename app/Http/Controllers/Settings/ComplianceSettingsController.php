<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateComplianceSettingsRequest;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class ComplianceSettingsController extends Controller
{
    private const array SETTING_FIELDS = [
        'inactive_member_purge_days',
        'audit_log_retention_days',
        'pii_visibility',
        'cookie_banner_text',
        'privacy_policy_url',
        'terms_url',
    ];

    private const array PII_FIELD_OPTIONS = [
        ['key' => 'email', 'label' => 'Email address'],
        ['key' => 'phone', 'label' => 'Phone number'],
        ['key' => 'date_of_birth', 'label' => 'Date of birth'],
        ['key' => 'address', 'label' => 'Street address'],
        ['key' => 'city', 'label' => 'City'],
        ['key' => 'state', 'label' => 'State / Province'],
        ['key' => 'country', 'label' => 'Country'],
    ];

    public function edit(Request $request): Response
    {
        $church = $request->user()->church;
        Gate::authorize('view', $church);

        $setting = $church->setting()->firstOrCreate([]);

        return Inertia::render('app/settings/compliance/edit', [
            'compliance' => [
                'inactive_member_purge_days' => $setting->inactive_member_purge_days,
                'audit_log_retention_days' => $setting->audit_log_retention_days,
                'pii_visibility' => $setting->pii_visibility ?? [],
                'cookie_banner_text' => $setting->cookie_banner_text,
                'privacy_policy_url' => $setting->privacy_policy_url,
                'terms_url' => $setting->terms_url,
            ],
            'church' => [
                'id' => $church->id,
                'owner_id' => $church->owner_id,
                'slug' => $church->slug,
                'status' => $church->status,
                'is_owner' => $request->user()->isOwnerOf($church),
            ],
            'roleOptions' => Role::query()
                ->where('church_id', $church->id)
                ->orderBy('is_system', 'desc')
                ->orderBy('name')
                ->get(['id', 'name'])
                ->toArray(),
            'ownerCandidates' => User::query()
                ->where('church_id', $church->id)
                ->orderBy('name')
                ->get(['id', 'name', 'email'])
                ->toArray(),
            'piiFieldOptions' => self::PII_FIELD_OPTIONS,
        ]);
    }

    public function update(UpdateComplianceSettingsRequest $request): RedirectResponse
    {
        $church = $request->user()->church;
        Gate::authorize('update', $church);

        $validated = $request->validated();

        $attributes = array_intersect_key($validated, array_flip(self::SETTING_FIELDS));

        DB::transaction(function () use ($church, $attributes) {
            $church->setting()->updateOrCreate(
                ['church_id' => $church->getKey()],
                $attributes,
            );
        });

        return back()->with('success', 'Compliance settings updated.');
    }
}

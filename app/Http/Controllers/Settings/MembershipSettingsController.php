<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Enums\DuplicateMergeStrategy;
use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateMembershipSettingsRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class MembershipSettingsController extends Controller
{
    private const array SETTING_FIELDS = [
        'default_membership_status',
        'default_membership_type',
        'required_member_fields',
        'custom_member_fields',
        'gdpr_consent_text',
        'family_auto_link',
        'minor_age_cutoff',
        'photo_on_file_required',
        'duplicate_merge_strategy',
    ];

    public function edit(Request $request): Response
    {
        $church = $request->user()->church;
        Gate::authorize('view', $church);

        $setting = $church->setting()->firstOrCreate([]);

        return Inertia::render('app/settings/membership/edit', [
            'membership' => $setting->only([
                'default_membership_status',
                'default_membership_type',
                'required_member_fields',
                'custom_member_fields',
                'gdpr_consent_text',
                'family_auto_link',
                'minor_age_cutoff',
                'photo_on_file_required',
                'duplicate_merge_strategy',
            ]),
            'statuses' => MembershipStatus::values(),
            'types' => MembershipType::values(),
            'mergeStrategies' => DuplicateMergeStrategy::values(),
        ]);
    }

    public function update(UpdateMembershipSettingsRequest $request): RedirectResponse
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

        return back()->with('success', 'Membership defaults updated.');
    }
}

<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Enums\GroupMeetingFrequency;
use App\Enums\GroupType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateGroupSettingsRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class GroupSettingsController extends Controller
{
    private const array SETTING_FIELDS = [
        'default_group_type',
        'group_directory_public',
        'group_join_approval_required',
        'group_max_members',
        'group_leader_required',
        'group_default_meeting_frequency',
    ];

    public function edit(Request $request): Response
    {
        $church = $request->user()->church;
        Gate::authorize('view', $church);

        $setting = $church->setting()->firstOrCreate([]);

        return Inertia::render('app/settings/groups/edit', [
            'groups' => $setting->only([
                'default_group_type',
                'group_directory_public',
                'group_join_approval_required',
                'group_max_members',
                'group_leader_required',
                'group_default_meeting_frequency',
            ]),
            'groupTypes' => GroupType::values(),
            'meetingFrequencies' => GroupMeetingFrequency::values(),
        ]);
    }

    public function update(UpdateGroupSettingsRequest $request): RedirectResponse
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

        return back()->with('success', 'Group defaults updated.');
    }
}

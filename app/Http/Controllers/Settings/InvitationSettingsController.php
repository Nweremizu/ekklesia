<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateInvitationSettingsRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class InvitationSettingsController extends Controller
{
    private const array SETTING_FIELDS = [
        'invitation_expiry_days',
        'default_invite_role_id',
        'two_person_rule_enabled',
    ];

    public function update(UpdateInvitationSettingsRequest $request): RedirectResponse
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

        return back()->with('success', 'Invitation settings updated.');
    }
}

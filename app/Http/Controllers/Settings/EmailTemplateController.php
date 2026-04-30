<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\UpdateEmailTemplateRequest;
use App\Models\ChurchEmailTemplate;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class EmailTemplateController extends Controller
{
    public function edit(Request $request, ChurchEmailTemplate $template): Response
    {
        abort_unless(config('features.communications_settings'), 404);

        $church = $request->user()->church;
        Gate::authorize('view', $church);

        if ($template->church_id !== $church->id) {
            abort(404);
        }

        return Inertia::render('app/settings/communications/templates/edit', [
            'template' => $template->only(['id', 'key', 'subject', 'body_html', 'is_active']),
        ]);
    }

    public function update(UpdateEmailTemplateRequest $request, ChurchEmailTemplate $template): RedirectResponse
    {
        abort_unless(config('features.communications_settings'), 404);

        $church = $request->user()->church;
        Gate::authorize('update', $church);

        if ($template->church_id !== $church->id) {
            abort(404);
        }

        $template->update($request->validated());

        return back()->with('success', 'Template updated.');
    }
}

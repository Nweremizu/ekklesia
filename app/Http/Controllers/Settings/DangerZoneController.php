<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Enums\ChurchStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\ChangeSlugRequest;
use App\Http\Requests\Settings\DeleteChurchRequest;
use App\Http\Requests\Settings\TransferOwnershipRequest;
use App\Jobs\ExportChurchDataJob;
use App\Models\Church;
use App\Models\ChurchSlugRedirect;
use App\Models\Role;
use App\Models\User;
use App\Permissions\DefaultRoles;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class DangerZoneController extends Controller
{
    public function archive(Request $request): RedirectResponse
    {
        $church = $this->resolveChurch($request);
        Gate::authorize('delete', $church);

        $church->update([
            'status' => ChurchStatus::SUSPENDED->value,
        ]);

        return back()->with('success', 'Church archived.');
    }

    public function transferOwnership(TransferOwnershipRequest $request): RedirectResponse
    {
        $church = $this->resolveChurch($request);
        Gate::authorize('transferOwnership', $church);

        $newOwnerId = (string) $request->validated('new_owner_id');

        DB::transaction(function () use ($church, $newOwnerId) {
            $adminRole = Role::query()
                ->where('church_id', $church->id)
                ->where('name', DefaultRoles::ADMIN)
                ->first();

            $staffRole = Role::query()
                ->where('church_id', $church->id)
                ->where('name', DefaultRoles::STAFF)
                ->first();

            $previousOwnerId = $church->owner_id;

            $church->update([
                'owner_id' => $newOwnerId,
            ]);

            User::query()
                ->whereKey($newOwnerId)
                ->where('church_id', $church->id)
                ->update(['role_id' => $adminRole?->id]);

            if ($previousOwnerId !== null && $previousOwnerId !== $newOwnerId && $staffRole !== null) {
                User::query()
                    ->whereKey($previousOwnerId)
                    ->where('church_id', $church->id)
                    ->update(['role_id' => $staffRole->id]);
            }
        });

        return back()->with('success', 'Ownership transferred.');
    }

    public function changeSlug(ChangeSlugRequest $request): RedirectResponse
    {
        $church = $this->resolveChurch($request);
        Gate::authorize('delete', $church);

        $newSlug = (string) $request->validated('slug');
        $oldSlug = $church->slug;

        if ($newSlug === $oldSlug) {
            return back()->with('success', 'Slug is already set to that value.');
        }

        DB::transaction(function () use ($church, $newSlug, $oldSlug) {
            ChurchSlugRedirect::query()->updateOrCreate(
                ['old_slug' => $oldSlug],
                [
                    'church_id' => $church->id,
                    'redirected_at' => now(),
                ],
            );

            $church->update([
                'slug' => $newSlug,
            ]);
        });

        return back()->with('success', 'Church slug updated.');
    }

    public function delete(DeleteChurchRequest $request): RedirectResponse
    {
        $church = $this->resolveChurch($request);
        Gate::authorize('delete', $church);

        if (! $church->trashed()) {
            $church->delete();
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()
            ->route('login')
            ->with('status', 'Church deleted. Data will be permanently removed after 30 days.');
    }

    public function exportAllData(Request $request): RedirectResponse
    {
        $church = $this->resolveChurch($request);
        Gate::authorize('update', $church);

        ExportChurchDataJob::dispatch($church->id, $request->user()->id);

        return back()->with('success', 'Export queued. You will receive an email.');
    }

    public function downloadExport(Request $request, string $exportId): BinaryFileResponse
    {
        $church = $this->resolveChurch($request);
        Gate::authorize('update', $church);

        if ($request->string('church')->toString() !== $church->id) {
            abort(403);
        }

        if ($request->string('user')->toString() !== (string) $request->user()?->id) {
            abort(403);
        }

        $relativePath = ExportChurchDataJob::zipRelativePath($church->id, $exportId);
        $disk = Storage::disk('local');

        if (! $disk->exists($relativePath)) {
            abort(404);
        }

        return response()->download(
            $disk->path($relativePath),
            ExportChurchDataJob::downloadFilename($church->name),
        );
    }

    public function resetDemo(Request $request): RedirectResponse
    {
        $church = $this->resolveChurch($request);
        Gate::authorize('delete', $church);

        if ($church->status !== ChurchStatus::TRIAL->value) {
            throw ValidationException::withMessages([
                'church' => 'Demo reset is available for trial churches only.',
            ]);
        }

        return back()->with('success', 'Demo data reset.');
    }

    private function resolveChurch(Request $request): Church
    {
        $church = $request->user()?->church;

        if ($church === null) {
            throw new HttpResponseException(redirect()->route('onboarding.church'));
        }

        return $church;
    }
}

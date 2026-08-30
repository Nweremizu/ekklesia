<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Exception;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Auth\EmailVerificationRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmailVerificationController extends Controller
{
    /**
     * @throws AuthorizationException
     */
    public function notice(Request $request): Response|RedirectResponse
    {
        if ($request->user()?->hasVerifiedEmail()) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('auth/verify-email', [
            'status' => session('status'),
        ]);
    }

    public function send(Request $request): RedirectResponse
    {
        if ($request->user()?->hasVerifiedEmail()) {
            return redirect()->route('dashboard');
        }

        try {
            $request->user()?->sendEmailVerificationNotification();

            return back()->with('status', 'verification-link-sent');
        } catch (Exception) {
            // Silently handle email sending failure
            return back()->with('status', 'verification-link-failed');
        }
    }

    public function verify(EmailVerificationRequest $request): RedirectResponse
    {
        if (! $request->user()?->hasVerifiedEmail()) {
            $request->fulfill();
            $user = $request->user();

            // Invited users are activated on email verification.
            if ($user && $user->isPending() && $user->invited_by) {
                $user->activate();
            }
        }

        $user = $request->user();

        // Direct registrants without a church must complete onboarding next.
        if ($user && ! $user->church_id) {
            return redirect()->route('onboarding.church');
        }

        return redirect()->route('dashboard');
    }
}

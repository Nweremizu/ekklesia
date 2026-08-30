<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use Exception;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class LoginController extends Controller
{
    public function show(): Response
    {
        return Inertia::render('auth/login');
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();
        $request->session()->regenerate();

        $user = $request->user();

        if (! $user?->hasVerifiedEmail()) {
            try {
                $user?->sendEmailVerificationNotification();
                $status = 'verification-link-sent';
            } catch (Exception) {
                // If email fails, still show verification screen - user can resend
                $status = 'verification-link-failed';
            }

            return redirect()->route('verification.notice')
                ->with('status', $status);
        }

        if ($user?->isPending()) {
            if ($user->church_id) {
                // Invited user with a church is awaiting admin approval — block login.
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                return redirect()->route('login')
                    ->withErrors(['email' => 'Your account is pending approval. Please check your email.']);
            }

            // Direct registrant without a church — guide to workspace setup.
            return redirect()->route('onboarding.church');
        }

        // Re-engage users who abandoned onboarding (verified email but no church yet)
        if ($user && $user->hasVerifiedEmail() && ! $user->hasStartedOnboarding()) {
            return redirect()->route('onboarding.church');
        }

        return redirect()->intended(route('dashboard'));
    }

    public function destroy(Request $request): RedirectResponse
    {
        auth()->guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}

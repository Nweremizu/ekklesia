<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('forgot password flow works in the browser', function () {
    createChurchUser([
        'email' => 'browser-forgot@example.com',
    ]);

    $page = visit('/login');

    $page->click('Forgot your password?')
        ->assertPathIs('/forgot-password')
        ->type('#email', 'browser-forgot@example.com')
        ->pressAndWaitFor('Email password reset link')
        ->assertSee('We have emailed your password reset link.')
        ->assertNoSmoke();
});

test('reset password flow works in the browser and the user can sign in with the new password', function () {
    $user = createChurchUser([
        'email' => 'browser-reset@example.com',
        'password' => 'password',
    ]);

    $token = passwordResetTokenFor($user);

    $page = visit(route('password.reset', [
        'token' => $token,
        'email' => 'browser-reset@example.com',
    ], absolute: false));

    $page->assertSee('Set a new password')
        ->type('#password', 'new-password')
        ->type('#password_confirmation', 'new-password')
        ->click('Reset password')
        ->assertPathIs('/login')
        ->type('#email', 'browser-reset@example.com')
        ->type('#password', 'new-password')
        ->click('Sign in')
        ->assertPathIs('/dashboard')
        ->assertSee('Dashboard')
        ->assertNoSmoke();
});

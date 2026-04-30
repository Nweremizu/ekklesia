<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('self signup flows through post registration church onboarding and into email verification', function () {
    $page = visit('/register');

    $page->assertNoSmoke()
        ->type('#name', 'Browser Signup User')
        ->type('#email', 'browser-signup@example.com')
        ->type('#password', 'password')
        ->type('#password_confirmation', 'password')
        ->click('Create account')
        ->assertPathIs('/onboarding/post-registration')
        ->assertSee('Setting up your account')
        ->click('Continue')
        ->assertPathIs('/onboarding/church')
        ->assertSee('Create your church')
        ->type('#name', 'Browser Church')
        ->click('Create church workspace')
        ->assertPathIs('/email/verify')
        ->assertSee('Verify your email')
        ->assertNoSmoke();

    $this->assertAuthenticated();
});

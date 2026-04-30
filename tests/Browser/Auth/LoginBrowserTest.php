<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('verified active users can sign in from the browser and reach the dashboard without javascript errors', function () {
    createChurchUser([
        'email' => 'browser-login@example.com',
        'password' => 'password',
    ]);

    $page = visit('/login');

    $page->assertSee('Welcome back')
        ->assertNoSmoke()
        ->type('#email', 'browser-login@example.com')
        ->type('#password', 'password')
        ->click('Sign in')
        ->assertPathIs('/dashboard')
        ->assertSee('Dashboard')
        ->assertNoSmoke();

    $this->assertAuthenticated();
});

<?php

declare(strict_types=1);

use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('logout invalidates the authenticated session and regenerates the csrf token', function () {
    $user = createChurchUser();

    $this->actingAs($user);
    session(['persisted' => 'value']);
    $oldToken = session()->token();

    $response = $this->post(route('logout'));

    $response->assertRedirect(route('login'));
    $response->assertSessionMissing('persisted');

    $this->assertGuest();
    expect(session()->token())->not->toBe($oldToken);
});

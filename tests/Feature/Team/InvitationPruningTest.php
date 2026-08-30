<?php

declare(strict_types=1);

use App\Models\Invitation;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('expired unaccepted invitations past the 30-day grace period are in the prunable scope', function () {
    $prunable = Invitation::factory()->create([
        'expires_at' => now()->subDays(31),
        'accepted_at' => null,
    ]);

    $ids = (new Invitation)->prunable()->pluck('id');

    expect($ids)->toContain($prunable->id);
});

test('invitations within the 30-day grace period are excluded from the prunable scope', function () {
    $recentlyExpired = Invitation::factory()->create([
        'expires_at' => now()->subDays(29),
        'accepted_at' => null,
    ]);

    $ids = (new Invitation)->prunable()->pluck('id');

    expect($ids)->not->toContain($recentlyExpired->id);
});

test('accepted invitations are excluded from the prunable scope even if expired', function () {
    $accepted = Invitation::factory()->create([
        'expires_at' => now()->subDays(60),
        'accepted_at' => now()->subDays(55),
    ]);

    $ids = (new Invitation)->prunable()->pluck('id');

    expect($ids)->not->toContain($accepted->id);
});

test('active invitations not yet expired are excluded from the prunable scope', function () {
    $active = Invitation::factory()->create([
        'expires_at' => now()->addDays(7),
        'accepted_at' => null,
    ]);

    $ids = (new Invitation)->prunable()->pluck('id');

    expect($ids)->not->toContain($active->id);
});

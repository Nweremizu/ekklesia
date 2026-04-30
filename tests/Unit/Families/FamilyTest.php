<?php

declare(strict_types=1);

use App\Models\Family;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('family full address combines available address parts in order', function () {
    $family = new Family([
        'address_line_one' => '12 Palm Avenue',
        'address_line_two' => 'Suite 5',
        'city' => 'Lagos',
        'state' => 'Lagos',
        'country' => 'Nigeria',
    ]);

    expect($family->fullAddress())->toBe(
        '12 Palm Avenue, Suite 5, Lagos, Lagos, Nigeria',
    );
});

test('family status flags reflect archived and incomplete household state', function () {
    $family = new Family([
        'is_archived' => true,
        'head_id' => null,
        'primary_phone' => null,
        'primary_email' => null,
    ]);
    $family->setRelation('members', collect());

    expect($family->statusFlags())->toBe([
        'archived',
        'no_head_assigned',
        'missing_primary_contact',
        'no_members',
        'incomplete',
    ]);
});

test('family is not incomplete when it has a head, contact, and linked members', function () {
    $family = new Family([
        'head_id' => 'member-1',
        'primary_phone' => '08060000000',
    ]);
    $family->setRelation('members', collect([(object) ['id' => 'member-1']]));

    expect($family->isIncomplete())->toBeFalse()
        ->and($family->statusFlags())->toBe([]);
});

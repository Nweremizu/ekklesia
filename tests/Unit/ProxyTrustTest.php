<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

uses(TestCase::class);

test('verification urls honor forwarded https headers behind a trusted proxy', function () {
    Route::get('/proxy-url-test', fn (): string => URL::temporarySignedRoute(
        'verification.verify',
        now()->addHour(),
        [
            'id' => 1,
            'hash' => 'hash',
        ],
    ));

    $response = $this->withHeaders([
        'X-Forwarded-Host' => 'app.example.com',
        'X-Forwarded-Proto' => 'https',
        'X-Forwarded-Port' => '443',
    ])->get('/proxy-url-test');

    expect($response->getContent())->toStartWith('https://app.example.com');
});

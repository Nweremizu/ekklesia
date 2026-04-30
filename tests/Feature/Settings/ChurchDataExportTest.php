<?php

declare(strict_types=1);

use App\Jobs\ExportChurchDataJob;
use App\Mail\ExportReadyMail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

uses(RefreshDatabase::class);

test('church export emails a signed download link for the generated archive', function () {
    Mail::fake();
    Storage::fake('local');

    $requestedByUser = createChurchUser([
        'email' => 'owner@example.test',
    ]);
    $church = $requestedByUser->church;

    createChurchFamily([], $church);
    createChurchMember([], $church);

    $job = new ExportChurchDataJob($church->id, $requestedByUser->id, 'export-ready-test');
    $job->handle();

    Storage::disk('local')->assertExists(
        ExportChurchDataJob::zipRelativePath($church->id, 'export-ready-test'),
    );

    $downloadUrl = null;

    Mail::assertSent(ExportReadyMail::class, function (ExportReadyMail $mail) use (&$downloadUrl, $requestedByUser): bool {
        $downloadUrl = $mail->payload['download_url'];

        return $mail->hasTo($requestedByUser->email)
            && str_contains($mail->payload['download_url'], 'export-ready-test');
    });

    expect($downloadUrl)->not->toBeNull();

    $this->actingAs($requestedByUser)
        ->get($downloadUrl)
        ->assertDownload(ExportChurchDataJob::downloadFilename($church->name));
});

test('schedule list includes the church deletion pruning job', function () {
    $this->artisan('schedule:list')
        ->expectsOutputToContain('churches:force-delete')
        ->assertExitCode(0);
});

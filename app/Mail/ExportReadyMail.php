<?php

declare(strict_types=1);

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ExportReadyMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     *
     * @param  array{
     *     subject:string,
     *     preview_text:string,
     *     church_name:string,
     *     requested_by_name:string,
     *     download_url:string,
     *     expires_at_human:string
     * }  $payload
     */
    public function __construct(public array $payload) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: $this->payload['subject'],
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.export-ready',
            text: 'emails.export-ready-text',
            with: [
                ...$this->payload,
            ],
        );
    }
}

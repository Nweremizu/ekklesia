<?php

declare(strict_types=1);

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class InvitationMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * Create a new message instance.
     *
     * @param  array{
     *     subject:string,
     *     preview_text:string,
     *     body_html:string,
     *     church_name:string,
     *     invitee_first_name:string,
     *     inviter_name:string,
     *     accept_url:string,
     *     logo_url:string|null,
     *     primary_color:string,
     *     secondary_color:string,
     *     note:string|null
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
            view: 'emails.invitation',
            text: 'emails.invitation-text',
            with: [
                ...$this->payload,
            ],
        );
    }
}

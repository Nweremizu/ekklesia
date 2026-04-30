<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Church;
use App\Models\ChurchEmailTemplate;
use Illuminate\Database\Seeder;

class ChurchEmailTemplateSeeder extends Seeder
{
    public const TEMPLATES = [
        [
            'key' => 'welcome',
            'subject' => 'Welcome to {{ church.name }}',
            'body_html' => '<p>Hi {{ member.first_name }},</p><p>We are delighted to welcome you to {{ church.name }}. Reply to this email if you have any questions.</p>',
        ],
        [
            'key' => 'invite',
            'subject' => "You're invited to join {{ church.name }}",
            'body_html' => '<p>We are glad to invite you into the life of {{ church.name }}.</p><p>You can review this invitation, create your account, and continue with registration using the secure button in this email.</p><p>If you were expecting this invitation, you can proceed with confidence.</p>',
        ],
        [
            'key' => 'service_reminder',
            'subject' => 'Reminder: {{ service.name }} on {{ service.date }}',
            'body_html' => '<p>Hi {{ member.first_name }},</p><p>Just a reminder that {{ service.name }} is on {{ service.date }} at {{ service.time }}. See you there!</p>',
        ],
        [
            'key' => 'birthday',
            'subject' => 'Happy birthday, {{ member.first_name }}!',
            'body_html' => '<p>Happy birthday, {{ member.first_name }}! The {{ church.name }} family is celebrating with you today.</p>',
        ],
        [
            'key' => 'giving_receipt',
            'subject' => 'Your giving receipt from {{ church.name }}',
            'body_html' => '<p>Hi {{ member.first_name }},</p><p>Thank you for your gift of {{ gift.amount }} on {{ gift.date }}. This email is your receipt.</p>',
        ],
    ];

    public function run(?Church $church = null): void
    {
        if ($church === null) {
            Church::query()->each(fn (Church $c) => $this->seedFor($c));

            return;
        }

        $this->seedFor($church);
    }

    public function seedFor(Church $church): void
    {
        foreach (self::TEMPLATES as $template) {
            ChurchEmailTemplate::withoutGlobalScopes()->firstOrCreate(
                ['church_id' => $church->id, 'key' => $template['key']],
                [
                    'subject' => $template['subject'],
                    'body_html' => $template['body_html'],
                    'is_active' => true,
                ],
            );
        }
    }
}

<?php

declare(strict_types=1);

namespace App\Enums;

enum FollowUpType: string
{
    case PhoneCall = 'phone_call';
    case HomeVisit = 'home_visit';
    case Email = 'email';
    case TextMessage = 'text_message';
    case InPerson = 'in_person';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::PhoneCall => 'Phone Call',
            self::HomeVisit => 'Home Visit',
            self::Email => 'Email',
            self::TextMessage => 'Text Message',
            self::InPerson => 'In Person',
            self::Other => 'Other',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

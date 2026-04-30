<?php

declare(strict_types=1);

namespace App\Enums;

enum MembershipType: string
{
    case Full = 'full';
    case Associate = 'associate';
    case Child = 'child';
    case Guest = 'guest';

    public function label(): string
    {
        return match ($this) {
            self::Full => 'Full Member',
            self::Associate => 'Associate Member',
            self::Child => 'Child',
            self::Guest => 'Guest',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

<?php

declare(strict_types=1);

namespace App\Enums;

enum TimeFormat: string
{
    case TwelveHour = '12h';
    case TwentyFourHour = '24h';

    public function label(): string
    {
        return match ($this) {
            self::TwelveHour => '12-hour (1:30 PM)',
            self::TwentyFourHour => '24-hour (13:30)',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

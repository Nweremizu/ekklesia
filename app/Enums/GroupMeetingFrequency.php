<?php

declare(strict_types=1);

namespace App\Enums;

enum GroupMeetingFrequency: string
{
    case Weekly = 'weekly';
    case Biweekly = 'biweekly';
    case Monthly = 'monthly';
    case None = 'none';

    public function label(): string
    {
        return match ($this) {
            self::Weekly => 'Weekly',
            self::Biweekly => 'Every other week',
            self::Monthly => 'Monthly',
            self::None => 'No set frequency',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

<?php

declare(strict_types=1);

namespace App\Enums;

enum MembershipStatus: string
{
    case Active = 'active';
    case Inactive = 'inactive';
    case Visitor = 'visitor';
    case Prospect = 'prospect';
    case Transferred = 'transferred';
    case Deceased = 'deceased';

    public function label(): string
    {
        return match ($this) {
            self::Active => 'Active',
            self::Inactive => 'Inactive',
            self::Visitor => 'Visitor',
            self::Prospect => 'Prospect',
            self::Transferred => 'Transferred',
            self::Deceased => 'Deceased',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Active => 'green',
            self::Inactive => 'gray',
            self::Visitor => 'blue',
            self::Prospect => 'yellow',
            self::Transferred => 'orange',
            self::Deceased => 'red',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

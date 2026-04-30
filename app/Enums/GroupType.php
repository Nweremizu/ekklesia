<?php

declare(strict_types=1);

namespace App\Enums;

enum GroupType: string
{
    case Ministry = 'ministry';
    case Department = 'department';
    case SmallGroup = 'small_group';
    case Choir = 'choir';
    case Youth = 'youth';
    case Children = 'children';
    case Cell = 'cell';
    case Other = 'other';

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

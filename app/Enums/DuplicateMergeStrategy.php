<?php

declare(strict_types=1);

namespace App\Enums;

enum DuplicateMergeStrategy: string
{
    case StrictEmail = 'strict_email';
    case FuzzyNameDob = 'fuzzy_name_dob';

    public function label(): string
    {
        return match ($this) {
            self::StrictEmail => 'Strict (match email exactly)',
            self::FuzzyNameDob => 'Fuzzy (match name + date of birth)',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

<?php

declare(strict_types=1);

namespace App\Enums;

enum ChurchStatus: string
{
    case ACTIVE = 'active';
    case SUSPENDED = 'suspended';
    case TRIAL = 'trial';
    case UNLIMITED = 'unlimited';

    public function label(): string
    {
        return match ($this) {
            self::ACTIVE => 'Active',
            self::SUSPENDED => 'Suspended',
            self::TRIAL => 'Trial',
            self::UNLIMITED => 'Unlimited',
        };
    }
}

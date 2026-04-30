<?php

declare(strict_types=1);

namespace App\Enums;

enum AttendanceCaptureMode: string
{
    case SelfCheckin = 'self_checkin';
    case Qr = 'qr';
    case Roster = 'roster';

    public function label(): string
    {
        return match ($this) {
            self::SelfCheckin => 'Self check-in',
            self::Qr => 'QR code',
            self::Roster => 'Roster',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

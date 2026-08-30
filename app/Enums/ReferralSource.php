<?php

declare(strict_types=1);

namespace App\Enums;

enum ReferralSource: string
{
    case Friend = 'friend';
    case FamilyMember = 'family_member';
    case SocialMedia = 'social_media';
    case Website = 'website';
    case OutreachEvent = 'outreach_event';
    case WalkIn = 'walk_in';
    case Advertisement = 'advertisement';
    case Broadcast = 'broadcast';
    case Other = 'other';

    public function label(): string
    {
        return match ($this) {
            self::Friend => 'Friend',
            self::FamilyMember => 'Family Member',
            self::SocialMedia => 'Social Media',
            self::Website => 'Website',
            self::OutreachEvent => 'Outreach Event',
            self::WalkIn => 'Walk-in',
            self::Advertisement => 'Advertisement',
            self::Broadcast => 'Broadcast (Radio/TV)',
            self::Other => 'Other',
        };
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}

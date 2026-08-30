<?php

declare(strict_types=1);

namespace App\Enums;

enum PipelineStage: string
{
    // Pre-attendance (evangelism pipeline)
    case OutreachContact = 'outreach_contact';
    case Invited = 'invited';

    // Visitor funnel
    case FirstTimer = 'first_timer';
    case ReturningVisitor = 'returning_visitor';
    case RegularVisitor = 'regular_visitor';

    // Membership interest
    case Prospect = 'prospect';

    // Terminal states
    case Member = 'member';
    case Disengaged = 'disengaged';

    public function label(): string
    {
        return match ($this) {
            self::OutreachContact => 'Outreach Contact',
            self::Invited => 'Invited',
            self::FirstTimer => 'First Timer',
            self::ReturningVisitor => 'Returning Visitor',
            self::RegularVisitor => 'Regular Visitor',
            self::Prospect => 'Prospect',
            self::Member => 'Member',
            self::Disengaged => 'Disengaged',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::OutreachContact => 'purple',
            self::Invited => 'indigo',
            self::FirstTimer => 'blue',
            self::ReturningVisitor => 'cyan',
            self::RegularVisitor => 'teal',
            self::Prospect => 'yellow',
            self::Member => 'green',
            self::Disengaged => 'gray',
        };
    }

    public function isVisitorStage(): bool
    {
        return in_array($this, [self::FirstTimer, self::ReturningVisitor, self::RegularVisitor], true);
    }

    public function isPreAttendance(): bool
    {
        return in_array($this, [self::OutreachContact, self::Invited], true);
    }

    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Ordered left-to-right for Kanban display.
     *
     * @return array<int, self>
     */
    public static function funnelOrder(): array
    {
        return [
            self::OutreachContact,
            self::Invited,
            self::FirstTimer,
            self::ReturningVisitor,
            self::RegularVisitor,
            self::Prospect,
        ];
    }
}

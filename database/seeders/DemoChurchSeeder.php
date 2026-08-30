<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Models\Attendance;
use App\Models\Church;
use App\Models\ChurchSetting;
use App\Models\Family;
use App\Models\Group;
use App\Models\Member;
use App\Models\MemberNote;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoChurchSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            $church = $this->createChurch();
            [$adminRole, $staffRole, $memberRole] = $this->createRoles($church);
            $owner = $this->createOwner($church, $adminRole);

            $church->update(['owner_id' => $owner->id]);

            $this->createChurchSettings($church);

            $members = $this->createMembers($church, $owner, 200);
            $this->createFamilies($church, $members);
            $this->createGroups($church, $members);
            $this->createServices($church, $owner, $members);
            $this->createMemberNotes($church, $owner, $members);
        });
    }

    private function createChurch(): Church
    {
        return Church::create([
            'id' => (string) Str::uuid(),
            'name' => 'Grace Community Church',
            'legal_name' => 'Grace Community Church Ministries International',
            'slug' => 'grace-community',
            'email' => 'hello@gracecommunity.church',
            'phone' => '+234 801 234 5678',
            'country' => 'Nigeria',
            'state' => 'Lagos',
            'city' => 'Lagos',
            'address' => '15 Faith Avenue, Victoria Island',
            'postal_code' => '101001',
            'latitude' => 6.4281,
            'longitude' => 3.4219,
            'timezone' => 'Africa/Lagos',
            'currency' => 'NGN',
            'brand_primary_color' => '#1D4ED8',
            'brand_secondary_color' => '#DBEAFE',
            'status' => 'active',
        ]);
    }

    private function createRoles(Church $church): array
    {
        $admin = Role::create([
            'id' => (string) Str::uuid(),
            'church_id' => $church->id,
            'name' => 'Administrator',
            'description' => 'Full access to all features',
            'is_system' => true,
            'permissions' => ['*'],
        ]);

        $staff = Role::create([
            'id' => (string) Str::uuid(),
            'church_id' => $church->id,
            'name' => 'Staff',
            'description' => 'Can manage members, groups, and attendance',
            'is_system' => false,
            'permissions' => [
                'members.*',
                'groups.*',
                'attendance.*',
                'families.*',
            ],
        ]);

        $member = Role::create([
            'id' => (string) Str::uuid(),
            'church_id' => $church->id,
            'name' => 'Member',
            'description' => 'Basic access for registered members',
            'is_system' => false,
            'permissions' => [
                'members.view',
                'attendance.view',
            ],
        ]);

        return [$admin, $staff, $member];
    }

    private function createOwner(Church $church, Role $adminRole): User
    {
        $owner = User::create([
            'id' => (string) Str::uuid(),
            'name' => 'Pastor Emmanuel Adeyemi',
            'email' => 'pastor@gracecommunity.church',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'church_id' => $church->id,
            'role_id' => $adminRole->id,
            'status' => 'active',
        ]);

        // Create a second admin (church secretary)
        User::create([
            'id' => (string) Str::uuid(),
            'name' => 'Sister Blessing Okonkwo',
            'email' => 'secretary@gracecommunity.church',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'church_id' => $church->id,
            'role_id' => $adminRole->id,
            'status' => 'active',
        ]);

        // Demo login (easy for testing)
        User::create([
            'id' => (string) Str::uuid(),
            'name' => 'Demo Admin',
            'email' => 'demo@gracecommunity.church',
            'email_verified_at' => now(),
            'password' => Hash::make('password'),
            'church_id' => $church->id,
            'role_id' => $adminRole->id,
            'status' => 'active',
        ]);

        return $owner;
    }

    private function createChurchSettings(Church $church): void
    {
        ChurchSetting::create([
            'id' => (string) Str::uuid(),
            'church_id' => $church->id,
            'tagline' => 'Where Faith Meets Community',
            'denomination' => 'Pentecostal',
            'founded_date' => '2005-03-12',
            'description' => 'Grace Community Church is a Spirit-filled congregation committed to worship, discipleship, and community transformation in Lagos and beyond.',
            'website_url' => 'https://gracecommunity.church',
            'social_facebook' => 'https://facebook.com/gracecommunity',
            'social_instagram' => 'https://instagram.com/gracecommunity',
            'social_youtube' => 'https://youtube.com/@gracecommunity',
            'date_format' => 'DD/MM/YYYY',
            'time_format' => '12h',
            'first_day_of_week' => 0,
            'locale' => 'en-NG',
            'default_service_days' => json_encode([0]),
            'default_service_time' => '09:00',
            'attendance_capture_mode' => 'manual',
            'default_no_show_status' => 'absent',
            'checkin_window_before_minutes' => 60,
            'checkin_window_after_minutes' => 120,
            'late_threshold_minutes' => 15,
            'require_guest_capture' => false,
            'default_membership_status' => 'visitor',
            'default_membership_type' => 'guest',
            'family_auto_link' => true,
            'minor_age_cutoff' => 18,
            'invitation_expiry_days' => 7,
            'mail_from_name' => 'Grace Community Church',
            'mail_from_email' => 'hello@gracecommunity.church',
        ]);
    }

    /** @return Collection<int, Member> */
    private function createMembers(Church $church, User $owner, int $count): Collection
    {
        $nigerianFirstNamesMale = [
            'Emmanuel', 'Chukwuemeka', 'Oluwaseun', 'Adebayo', 'Chidi',
            'Emeka', 'Gbenga', 'Ifeanyi', 'Kelechi', 'Lanre',
            'Moses', 'Nnamdi', 'Olusegun', 'Promise', 'Raphael',
            'Samuel', 'Taiwo', 'Uche', 'Victor', 'Yemi',
            'Abiodun', 'Babatunde', 'Celestine', 'David', 'Felix',
            'Godwin', 'Henry', 'Isaac', 'Joshua', 'Kenneth',
            'Leke', 'Michael', 'Nsikak', 'Obinna', 'Peter',
            'Quincy', 'Richard', 'Solomon', 'Tunde', 'Uchenna',
        ];

        $nigerianFirstNamesFemale = [
            'Adaeze', 'Blessing', 'Chioma', 'Damilola', 'Ebere',
            'Funke', 'Grace', 'Helen', 'Ifeoma', 'Joy',
            'Kemi', 'Linda', 'Mary', 'Ngozi', 'Olamide',
            'Peace', 'Queen', 'Ruth', 'Sharon', 'Toyin',
            'Amaka', 'Bukola', 'Chiamaka', 'Dupe', 'Esther',
            'Folake', 'Gloria', 'Hope', 'Isioma', 'Josephine',
            'Kehinde', 'Lola', 'Martha', 'Nkechi', 'Oluwakemi',
            'Patricia', 'Rachael', 'Stella', 'Titilayo', 'Uchenna',
        ];

        $nigerianLastNames = [
            'Adeyemi', 'Okonkwo', 'Babatunde', 'Chukwu', 'Eze',
            'Fashola', 'Gbadamosi', 'Hassan', 'Ibe', 'Johnson',
            'Kalu', 'Lawal', 'Martins', 'Nwosu', 'Obi',
            'Peters', 'Quadri', 'Raji', 'Salami', 'Thomas',
            'Ukwu', 'Vincent', 'Williams', 'Xavier', 'Yakubu',
            'Adeleke', 'Balogun', 'Coker', 'Dike', 'Enyinnaya',
            'Fagbemi', 'Garuba', 'Haruna', 'Idowu', 'Jegede',
            'Kazeem', 'Ladi', 'Musa', 'Nduka', 'Okeke',
            'Philips', 'Rafiu', 'Sanni', 'Taiwo', 'Umeh',
        ];

        $occupations = [
            'Software Engineer', 'Medical Doctor', 'Nurse', 'Teacher', 'Lawyer',
            'Accountant', 'Business Owner', 'Civil Servant', 'Banker', 'Pastor',
            'Engineer', 'Pharmacist', 'Architect', 'Economist', 'Journalist',
            'Police Officer', 'Military Officer', 'Trader', 'Farmer', 'Student',
            'Lecturer', 'Entrepreneur', 'Marketing Executive', 'HR Manager', 'Consultant',
        ];

        $employers = [
            'Access Bank', 'GTBank', 'First Bank', 'Dangote Group', 'MTN Nigeria',
            'Airtel Nigeria', 'Nestle Nigeria', 'Total Energies', 'Shell Nigeria', 'Chevron',
            'Federal Ministry of Health', 'Lagos State Government', 'University of Lagos', 'NNPC', 'PHCN',
            'Zenith Bank', 'UBA', 'Stanbic IBTC', 'Self Employed', 'Lagos State University',
        ];

        $previousChurches = [
            'Living Faith Church', 'RCCG', 'Winners Chapel', 'Mountain of Fire', 'Deeper Life',
            'Christ Embassy', 'House on the Rock', 'Daystar Christian Centre', null, null, null,
        ];

        $lagosAreas = [
            'Victoria Island', 'Lekki', 'Ajah', 'Ikoyi', 'Ikeja',
            'Surulere', 'Yaba', 'Mushin', 'Oshodi', 'Festac',
            'Isolo', 'Ejigbo', 'Ipaja', 'Badagry', 'Epe',
            'Ikorodu', 'Maryland', 'Gbagada', 'Magodo', 'Ojodu',
        ];

        // Status distribution for a realistic church
        $statusPool = array_merge(
            array_fill(0, 140, 'active'),      // 70%
            array_fill(0, 30, 'visitor'),       // 15%
            array_fill(0, 15, 'inactive'),      // 7.5%
            array_fill(0, 10, 'prospect'),      // 5%
            array_fill(0, 4, 'transferred'),    // 2%
            array_fill(0, 1, 'deceased'),       // 0.5%
        );

        $typePool = array_merge(
            array_fill(0, 110, 'full'),         // 55%
            array_fill(0, 50, 'associate'),     // 25%
            array_fill(0, 25, 'guest'),         // 12.5%
            array_fill(0, 15, 'child'),         // 7.5%
        );

        $maritalPool = array_merge(
            array_fill(0, 80, 'married'),
            array_fill(0, 90, 'single'),
            array_fill(0, 15, 'widowed'),
            array_fill(0, 12, 'divorced'),
            array_fill(0, 3, 'separated'),
        );

        $baptismTypes = ['believer', 'believer', 'believer', 'infant', 'none'];

        shuffle($statusPool);
        shuffle($typePool);
        shuffle($maritalPool);

        $members = collect();
        $usedEmails = [];

        for ($i = 0; $i < $count; $i++) {
            $gender = ($i % 2 === 0) ? 'male' : 'female';
            $firstName = $gender === 'male'
                ? $nigerianFirstNamesMale[array_rand($nigerianFirstNamesMale)]
                : $nigerianFirstNamesFemale[array_rand($nigerianFirstNamesFemale)];
            $lastName = $nigerianLastNames[array_rand($nigerianLastNames)];

            // Generate unique email
            $baseEmail = strtolower("{$firstName}.{$lastName}").($i > 0 ? $i : '').'@example.com';
            $baseEmail = str_replace(' ', '', $baseEmail);
            $email = $baseEmail;
            $emailSuffix = 1;
            while (in_array($email, $usedEmails)) {
                $email = strtolower("{$firstName}.{$lastName}{$emailSuffix}@example.com");
                $emailSuffix++;
            }
            $usedEmails[] = $email;

            $status = $statusPool[$i];
            $type = $typePool[$i];
            $marital = $maritalPool[$i];

            // Age distribution: mostly 18-65
            $minAge = ($type === 'child') ? 5 : 18;
            $maxAge = ($type === 'child') ? 17 : 75;
            $dob = Carbon::now()->subYears(rand($minAge, $maxAge))->subDays(rand(0, 364));

            // Joined date: spread over last 10 years
            $joinedAt = Carbon::now()->subDays(rand(30, 3650));
            if ($status === 'visitor' || $status === 'prospect') {
                $joinedAt = Carbon::now()->subDays(rand(7, 180));
            }

            $hasBaptism = in_array($status, ['active', 'inactive', 'transferred']) && rand(0, 100) > 20;
            $baptismType = $hasBaptism ? $baptismTypes[array_rand($baptismTypes)] : 'none';
            $baptismDate = $hasBaptism ? $joinedAt->copy()->addDays(rand(0, 365)) : null;

            $hasSalvation = $hasBaptism && rand(0, 100) > 30;
            $salvationDate = $hasSalvation ? $joinedAt->copy()->subDays(rand(0, 180)) : null;

            $area = $lagosAreas[array_rand($lagosAreas)];

            $member = Member::withoutGlobalScopes()->create([
                'id' => (string) Str::uuid(),
                'church_id' => $church->id,
                'added_by' => $owner->id,
                'first_name' => $firstName,
                'last_name' => $lastName,
                'middle_name' => rand(0, 3) > 0 ? $nigerianFirstNamesMale[array_rand($nigerianFirstNamesMale)] : null,
                'gender' => $gender,
                'date_of_birth' => $dob->toDateString(),
                'marital_status' => $marital,
                'occupation' => $type !== 'child' ? $occupations[array_rand($occupations)] : 'Student',
                'employer' => $type !== 'child' ? $employers[array_rand($employers)] : 'School',
                'email' => $email,
                'phone' => '+234 '.rand(700, 919).' '.rand(100, 999).' '.rand(1000, 9999),
                'address' => rand(1, 50).' '.['Adeola', 'Bode Thomas', 'Broad', 'Campbell', 'Eko', 'Falomo', 'Glover', 'Herbert Macaulay'][array_rand(['Adeola', 'Bode Thomas', 'Broad', 'Campbell', 'Eko', 'Falomo', 'Glover', 'Herbert Macaulay'])].' Street',
                'city' => 'Lagos',
                'state' => 'Lagos',
                'country' => 'Nigeria',
                'membership_status' => $status,
                'membership_type' => $type,
                'joined_at' => $joinedAt->toDateString(),
                'baptism_date' => $baptismDate?->toDateString(),
                'baptism_type' => $baptismType,
                'salvation_date' => $salvationDate?->toDateString(),
                'previous_church' => $previousChurches[array_rand($previousChurches)],
                'emergency_contact_name' => $nigerianFirstNamesFemale[array_rand($nigerianFirstNamesFemale)].' '.$lastName,
                'emergency_contact_phone' => '+234 '.rand(700, 919).' '.rand(100, 999).' '.rand(1000, 9999),
                'emergency_contact_relationship' => ['Spouse', 'Parent', 'Sibling', 'Child', 'Friend'][array_rand(['Spouse', 'Parent', 'Sibling', 'Child', 'Friend'])],
            ]);

            $members->push($member);
        }

        return $members;
    }

    private function createFamilies(Church $church, Collection $members): void
    {
        $marriedMembers = $members->filter(fn ($m) => $m->marital_status === 'married' && $m->membership_type !== MembershipType::Child);
        $maleMarried = $marriedMembers->filter(fn ($m) => $m->gender === 'male')->values();

        $lastNames = [
            'Adeyemi', 'Okonkwo', 'Babatunde', 'Chukwu', 'Eze',
            'Fashola', 'Gbadamosi', 'Hassan', 'Johnson', 'Kalu',
            'Lawal', 'Martins', 'Nwosu', 'Obi', 'Peters',
            'Salami', 'Thomas', 'Vincent', 'Williams', 'Yakubu',
        ];

        $salutations = ['Mr & Mrs', 'The', 'Pastor & Mrs', 'Dr & Mrs', 'Engr & Mrs', 'Barr & Mrs'];

        // Create ~40 families
        $familyCount = min(40, (int) floor($maleMarried->count() / 2));

        for ($i = 0; $i < $familyCount; $i++) {
            $head = $maleMarried->get($i);
            if (! $head) {
                continue;
            }

            $lastName = $lastNames[$i % count($lastNames)];
            $salutation = $salutations[array_rand($salutations)];

            $family = Family::withoutGlobalScopes()->create([
                'id' => (string) Str::uuid(),
                'church_id' => $church->id,
                'name' => "{$lastName} Family",
                'preferred_salutation' => "{$salutation} {$lastName}",
                'primary_phone' => $head->phone,
                'primary_email' => $head->email,
                'address_line_one' => $head->address,
                'city' => 'Lagos',
                'state' => 'Lagos',
                'country' => 'Nigeria',
                'tags' => [],
                'is_archived' => false,
            ]);

            // Assign head and 2-4 family members
            $head->update(['family_id' => $family->id]);
            $family->update(['head_id' => $head->id]);

            // Assign spouse (a female married member)
            $spouse = $members
                ->filter(fn ($m) => $m->gender === 'female' && $m->marital_status === 'married' && is_null($m->family_id))
                ->first();

            if ($spouse) {
                $spouse->update(['family_id' => $family->id, 'last_name' => $head->last_name]);
            }

            // Assign 1-3 children
            $children = $members
                ->filter(fn ($m) => $m->membership_type === MembershipType::Child && is_null($m->family_id))
                ->take(rand(1, 3));

            foreach ($children as $child) {
                $child->update(['family_id' => $family->id, 'last_name' => $head->last_name]);
            }
        }
    }

    private function createGroups(Church $church, Collection $members): void
    {
        $activeMembers = $members->filter(fn ($m) => $m->membership_status === MembershipStatus::Active)->values();

        $groupDefinitions = [
            ['name' => 'Sunday Service Team', 'type' => 'ministry', 'day' => 'Sunday', 'time' => '07:00', 'location' => 'Main Auditorium'],
            ['name' => 'Grace Choir', 'type' => 'choir', 'day' => 'Saturday', 'time' => '16:00', 'location' => 'Music Room'],
            ['name' => 'Youth Fellowship', 'type' => 'youth', 'day' => 'Friday', 'time' => '18:00', 'location' => 'Youth Hall'],
            ['name' => 'Children Church', 'type' => 'children', 'day' => 'Sunday', 'time' => '09:00', 'location' => 'Children Wing'],
            ['name' => 'Men\'s Fellowship', 'type' => 'ministry', 'day' => 'Saturday', 'time' => '08:00', 'location' => 'Conference Room A'],
            ['name' => 'Women\'s Fellowship', 'type' => 'ministry', 'day' => 'Wednesday', 'time' => '10:00', 'location' => 'Conference Room B'],
            ['name' => 'Ushering Department', 'type' => 'department', 'day' => 'Sunday', 'time' => '08:00', 'location' => 'Main Hall'],
            ['name' => 'Prayer Warriors', 'type' => 'ministry', 'day' => 'Tuesday', 'time' => '06:00', 'location' => 'Chapel'],
            ['name' => 'Evangelism Team', 'type' => 'ministry', 'day' => 'Saturday', 'time' => '09:00', 'location' => 'Foyer'],
            ['name' => 'Victoria Island Cell Group', 'type' => 'cell', 'day' => 'Thursday', 'time' => '19:00', 'location' => 'Members Home'],
            ['name' => 'Lekki Cell Group', 'type' => 'cell', 'day' => 'Wednesday', 'time' => '19:00', 'location' => 'Members Home'],
            ['name' => 'New Members Class', 'type' => 'small_group', 'day' => 'Sunday', 'time' => '11:30', 'location' => 'Room 101'],
        ];

        foreach ($groupDefinitions as $def) {
            $leaderIndex = array_rand($activeMembers->toArray());
            $leader = $activeMembers->get($leaderIndex);

            $group = Group::withoutGlobalScopes()->create([
                'id' => (string) Str::uuid(),
                'church_id' => $church->id,
                'name' => $def['name'],
                'type' => $def['type'],
                'description' => "The {$def['name']} group meets weekly for fellowship and ministry.",
                'leader_id' => $leader?->id,
                'is_active' => true,
                'meeting_day' => $def['day'],
                'meeting_time' => $def['time'],
                'meeting_location' => $def['location'],
            ]);

            // Assign 10-30 members per group
            $groupSize = rand(10, 30);
            $groupMembers = $activeMembers->random(min($groupSize, $activeMembers->count()));

            foreach ($groupMembers as $member) {
                // Avoid duplicate pivot entries
                DB::table('group_member')->insertOrIgnore([
                    'id' => (string) Str::uuid(),
                    'group_id' => $group->id,
                    'member_id' => $member->id,
                    'role' => 'member',
                    'joined_at' => Carbon::now()->subDays(rand(30, 730))->toDateTimeString(),
                    'left_at' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    private function createServices(Church $church, User $owner, Collection $members): void
    {
        $activeMembers = $members->filter(fn ($m) => $m->membership_status === MembershipStatus::Active)->values();
        $allAttendableMembers = $members->filter(fn ($m) => in_array($m->membership_status, [MembershipStatus::Active, MembershipStatus::Visitor, MembershipStatus::Inactive]))->values();

        $serviceTemplates = [
            ['name' => 'Sunday Morning Service', 'type' => 'sunday_morning'],
            ['name' => 'Wednesday Bible Study', 'type' => 'midweek'],
            ['name' => 'Friday Night Prayer', 'type' => 'prayer'],
        ];

        // Generate services for the past 12 months
        $startDate = Carbon::now()->subMonths(12)->startOfWeek(Carbon::SUNDAY);
        $current = $startDate->copy();

        while ($current->lessThan(Carbon::now())) {
            // Sunday service every week
            $this->seedService(
                $church,
                $owner,
                $allAttendableMembers,
                $activeMembers,
                'Sunday Morning Service',
                'sunday_morning',
                $current->copy()->setTime(9, 0),
                0.78 // 78% average attendance
            );

            // Wednesday Bible Study
            $wednesday = $current->copy()->next(Carbon::WEDNESDAY);
            if ($wednesday->lessThan(Carbon::now())) {
                $this->seedService(
                    $church,
                    $owner,
                    $allAttendableMembers,
                    $activeMembers,
                    'Wednesday Bible Study',
                    'midweek',
                    $wednesday->setTime(18, 30),
                    0.45
                );
            }

            // Friday Night Prayer (bi-weekly)
            if ((int) $current->format('W') % 2 === 0) {
                $friday = $current->copy()->next(Carbon::FRIDAY);
                if ($friday->lessThan(Carbon::now())) {
                    $this->seedService(
                        $church,
                        $owner,
                        $allAttendableMembers,
                        $activeMembers,
                        'Friday Night Prayer',
                        'prayer',
                        $friday->setTime(19, 0),
                        0.35
                    );
                }
            }

            $current->addWeek();
        }

        // Special services
        $specialServices = [
            ['name' => 'Annual Convention - Day 1', 'type' => 'special', 'date' => Carbon::now()->subMonths(6)->setDay(15)->setTime(10, 0)],
            ['name' => 'Annual Convention - Day 2', 'type' => 'special', 'date' => Carbon::now()->subMonths(6)->setDay(16)->setTime(10, 0)],
            ['name' => 'Easter Sunday Celebration', 'type' => 'special', 'date' => Carbon::now()->subMonths(3)->setDay(9)->setTime(9, 0)],
            ['name' => 'Christmas Carol Service', 'type' => 'special', 'date' => Carbon::now()->subMonths(1)->setDay(25)->setTime(18, 0)],
            ['name' => 'New Year Crossover Service', 'type' => 'crossover', 'date' => Carbon::now()->subMonths(6)->startOfYear()->setTime(22, 0)],
        ];

        foreach ($specialServices as $special) {
            if ($special['date']->lessThan(Carbon::now())) {
                $this->seedService(
                    $church,
                    $owner,
                    $allAttendableMembers,
                    $activeMembers,
                    $special['name'],
                    $special['type'],
                    $special['date'],
                    0.92
                );
            }
        }
    }

    private function seedService(
        Church $church,
        User $owner,
        Collection $allAttendable,
        Collection $activeMembers,
        string $name,
        string $type,
        Carbon $date,
        float $attendanceRate
    ): void {
        $service = Service::create([
            'id' => (string) Str::uuid(),
            'church_id' => $church->id,
            'name' => $name,
            'service_type' => $type,
            'service_date' => $date->toDateTimeString(),
            'service_timezone' => 'Africa/Lagos',
            'created_by' => $owner->id,
        ]);

        // Determine who attends this service
        $attendingCount = (int) round($activeMembers->count() * $attendanceRate);
        $attending = $activeMembers->random(min($attendingCount, $activeMembers->count()));

        // Add some visitors
        $visitorAttendees = $allAttendable
            ->filter(fn ($m) => $m->membership_status === MembershipStatus::Visitor)
            ->random(min(rand(2, 8), $allAttendable->filter(fn ($m) => $m->membership_status === MembershipStatus::Visitor)->count()));

        $allAttending = $attending->merge($visitorAttendees)->unique('id');

        $attendanceRows = [];
        foreach ($allAttending as $member) {
            $roll = rand(1, 100);
            $status = match (true) {
                $roll <= 85 => 'present',
                $roll <= 92 => 'late',
                $roll <= 96 => 'excused',
                default => 'absent',
            };

            $attendanceRows[] = [
                'id' => (string) Str::uuid(),
                'church_id' => $church->id,
                'service_id' => $service->id,
                'member_id' => $member->id,
                'status' => $status,
                'marked_by' => $owner->id,
                'created_at' => $date->toDateTimeString(),
                'updated_at' => $date->toDateTimeString(),
            ];
        }

        // Bulk insert in chunks to avoid memory issues
        foreach (array_chunk($attendanceRows, 100) as $chunk) {
            DB::table('attendance')->insert($chunk);
        }
    }

    private function createMemberNotes(Church $church, User $owner, Collection $members): void
    {
        $noteTemplates = [
            'general' => [
                'Very engaged member, always on time for services.',
                'Expressed interest in volunteering for the media team.',
                'Needs follow-up regarding upcoming membership class.',
                'Recently relocated from Abuja. Settling in well.',
                'Has strong musical background. Referred to choir.',
                'Interested in joining the evangelism team.',
                'Business owner who wants to support church building fund.',
                'Has young family. Connect them with family ministry.',
            ],
            'pastoral' => [
                'Met with pastor for counselling session. Doing well.',
                'Discussed career transition challenges. Prayed together.',
                'Expressed desire to grow in leadership. Connected with mentorship program.',
                'Marriage counselling referral made. Following up monthly.',
                'Shared testimony of healing. Encouraged to share with congregation.',
            ],
            'prayer_request' => [
                'Please pray for job breakthrough. Has been unemployed for 3 months.',
                'Awaiting medical test results. Needs prayer for divine health.',
                'Daughter travelling abroad for studies. Prayers for safe journey.',
                'Business facing challenges. Praying for financial breakthrough.',
                'Husband not yet a believer. Praying for salvation.',
            ],
            'follow_up' => [
                'Missed last 3 Sundays. Check in on Monday.',
                'New member - assign to connect group.',
                'Requested home visit after bereavement.',
                'Hospital visit scheduled for Thursday.',
                'Follow up on tithe commitment discussion.',
            ],
        ];

        $noteTypes = array_keys($noteTemplates);
        $selectedMembers = $members->random(min(80, $members->count()));

        foreach ($selectedMembers as $member) {
            $noteCount = rand(1, 4);
            for ($n = 0; $n < $noteCount; $n++) {
                $type = $noteTypes[array_rand($noteTypes)];
                $content = $noteTemplates[$type][array_rand($noteTemplates[$type])];

                MemberNote::withoutGlobalScopes()->create([
                    'id' => (string) Str::uuid(),
                    'church_id' => $church->id,
                    'member_id' => $member->id,
                    'author_id' => $owner->id,
                    'type' => $type,
                    'content' => $content,
                    'is_private' => $type === 'pastoral' ? (bool) rand(0, 1) : false,
                ]);
            }
        }
    }
}

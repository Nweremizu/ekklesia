<?php

declare(strict_types=1);

namespace App\Services\Seeding;

use App\Enums\AttendanceStatus;
use App\Enums\GroupType;
use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Enums\UserStatus;
use App\Models\Attendance;
use App\Models\Church;
use App\Models\Family;
use App\Models\Group;
use App\Models\Invitation;
use App\Models\Member;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use App\Permissions\DefaultRoles;
use Faker\Factory as FakerFactory;
use Faker\Generator;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use RuntimeException;

class OrganizationDataSeeder
{
    /**
     * @param  array{
     *     church_id:string|null,
     *     church_name:string,
     *     owner_name:string,
     *     owner_email:string,
     *     owner_password:string,
     *     staff_count:int,
     *     family_count:int,
     *     member_count:int,
     *     group_count:int,
     *     service_count:int,
     *     note_count:int,
     *     invitation_count:int,
     *     seed:int
     * }  $config
     * @return array{
     *     church: Church,
     *     owner: User,
     *     church_was_created: bool,
     *     owner_was_created: bool,
     *     counts: array{
     *         staff:int,
     *         families:int,
     *         members:int,
     *         groups:int,
     *         services:int,
     *         attendance:int,
     *         notes:int,
     *         invitations:int
     *     }
     * }
     */
    public function seed(array $config): array
    {
        return DB::transaction(function () use ($config): array {
            $faker = FakerFactory::create();
            $faker->seed($config['seed']);

            $churchWasCreated = $config['church_id'] === null;
            $church = $churchWasCreated
                ? $this->createChurch($config, $faker)
                : $this->findExistingChurch($config['church_id']);
            $roles = $this->resolveRoles($church);
            $ownerState = $this->resolveOwner($church, $roles['admin'], $config);
            $owner = $ownerState['owner'];
            $staffUsers = $this->createStaffUsers(
                $church,
                $roles['staff'],
                $owner,
                $config['staff_count'],
                $faker,
                User::query()->where('church_id', $church->id)->count(),
            );

            if ($church->owner_id !== $owner->id) {
                $church->update(['owner_id' => $owner->id]);
            }

            $this->ensureChurchSettings($church, $faker, $churchWasCreated);

            $families = $this->createFamilies(
                $church,
                $owner,
                $config['family_count'],
                $faker,
                Family::withoutGlobalScopes()->where('church_id', $church->id)->count(),
            );
            $allMembers = collect();
            $usersToLink = $this->filterUsersMissingMemberProfiles(
                $church,
                collect([$owner])->concat($staffUsers),
            );

            if ($usersToLink->isNotEmpty()) {
                $allMembers = $allMembers->concat(
                    $this->createLinkedMembersForUsers(
                        $church,
                        $families,
                        $usersToLink,
                        $owner,
                        $faker,
                    ),
                );
            }

            $remainingMembers = max(
                $config['member_count'] - $allMembers->count(),
                0,
            );

            if ($remainingMembers > 0) {
                $allMembers = $allMembers->concat(
                    $this->createGeneralMembers(
                        $church,
                        $families,
                        $owner,
                        $remainingMembers,
                        $faker,
                    ),
                );
            }

            $this->finalizeFamilies($families, $faker);

            $groups = $this->createGroups(
                $church,
                $owner,
                $allMembers,
                $config['group_count'],
                $faker,
            );

            $services = $this->createServices(
                $church,
                $owner,
                $config['service_count'],
                $faker,
            );

            $attendanceCount = $this->createAttendance(
                $church,
                $owner,
                $services,
                $allMembers,
                $faker,
            );

            $noteCount = $this->createMemberNotes(
                $church,
                collect([$owner])->concat($staffUsers),
                $allMembers,
                $config['note_count'],
                $faker,
            );

            $invitations = $this->createInvitations(
                $church,
                $owner,
                $roles['staff'],
                $config['invitation_count'],
                $faker,
                Invitation::withoutGlobalScopes()->where('church_id', $church->id)->count(),
            );

            return [
                'church' => $church->fresh(),
                'owner' => $owner->fresh(),
                'church_was_created' => $churchWasCreated,
                'owner_was_created' => $ownerState['was_created'],
                'counts' => [
                    'staff' => $staffUsers->count(),
                    'families' => $families->count(),
                    'members' => $allMembers->count(),
                    'groups' => $groups->count(),
                    'services' => $services->count(),
                    'attendance' => $attendanceCount,
                    'notes' => $noteCount,
                    'invitations' => $invitations->count(),
                ],
            ];
        });
    }

    private function findExistingChurch(?string $churchId): Church
    {
        return Church::withoutGlobalScopes()->findOrFail($churchId);
    }

    /**
     * @param  array{
     *     church_name:string,
     *     seed:int
     * }  $config
     */
    private function createChurch(array $config, Generator $faker): Church
    {
        $baseSlug = Str::slug($config['church_name']);
        $slug = $baseSlug;
        $suffix = 2;

        while (Church::withoutGlobalScopes()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$suffix}";
            $suffix++;
        }

        return Church::create([
            'owner_id' => null,
            'name' => $config['church_name'],
            'legal_name' => $config['church_name'],
            'slug' => $slug,
            'email' => sprintf('hello@%s.example.test', $slug),
            'phone' => $faker->numerify('+234 80# ### ####'),
            'country' => 'Nigeria',
            'state' => $faker->randomElement([
                'Lagos',
                'Abuja',
                'Rivers',
                'Oyo',
                'Kaduna',
            ]),
            'city' => $faker->city(),
            'address' => $faker->streetAddress(),
            'postal_code' => $faker->postcode(),
            'latitude' => $faker->latitude(4.5, 13.9),
            'longitude' => $faker->longitude(2.7, 14.6),
            'brand_primary_color' => $faker->randomElement([
                '#0F172A',
                '#14532D',
                '#7C2D12',
            ]),
            'brand_secondary_color' => $faker->randomElement([
                '#E2E8F0',
                '#DCFCE7',
                '#FED7AA',
            ]),
            'timezone' => 'Africa/Lagos',
            'currency' => 'NGN',
            'status' => 'active',
        ]);
    }

    /**
     * @return array{admin: Role, staff: Role}
     */
    private function resolveRoles(Church $church): array
    {
        DefaultRoles::seedFor($church);

        return [
            'admin' => Role::query()
                ->where('church_id', $church->id)
                ->where('name', DefaultRoles::ADMIN)
                ->firstOrFail(),
            'staff' => Role::query()
                ->where('church_id', $church->id)
                ->where('name', DefaultRoles::STAFF)
                ->firstOrFail(),
        ];
    }

    /**
     * @param  array{owner_name:string,owner_email:string,owner_password:string}  $config
     * @return array{owner: User, was_created: bool}
     */
    private function resolveOwner(Church $church, Role $role, array $config): array
    {
        if ($church->owner_id !== null) {
            $owner = User::query()->findOrFail($church->owner_id);

            return [
                'owner' => $this->normalizeOwner($owner, $church, $role),
                'was_created' => false,
            ];
        }

        $existingUser = User::query()->where('email', $config['owner_email'])->first();

        if ($existingUser !== null) {
            if ($existingUser->church_id !== null && $existingUser->church_id !== $church->id) {
                throw new RuntimeException(sprintf(
                    'The owner email [%s] already belongs to another church. Pass a different --owner-email value.',
                    $config['owner_email'],
                ));
            }

            return [
                'owner' => $this->normalizeOwner($existingUser, $church, $role),
                'was_created' => false,
            ];
        }

        $owner = User::create([
            'name' => $config['owner_name'],
            'email' => $config['owner_email'],
            'password' => Hash::make($config['owner_password']),
            'email_verified_at' => now(),
            'status' => UserStatus::ACTIVE->value,
            'church_id' => $church->id,
            'role_id' => $role->id,
        ]);

        return [
            'owner' => $this->normalizeOwner($owner, $church, $role),
            'was_created' => true,
        ];
    }

    private function normalizeOwner(User $owner, Church $church, Role $role): User
    {
        $owner->forceFill([
            'church_id' => $church->id,
            'role_id' => $role->id,
            'status' => UserStatus::ACTIVE->value,
            'email_verified_at' => $owner->email_verified_at ?? now(),
        ])->save();

        if ($church->owner_id !== $owner->id) {
            $church->update(['owner_id' => $owner->id]);
        }

        return $owner->fresh();
    }

    private function ensureChurchSettings(Church $church, Generator $faker, bool $overwriteExisting): void
    {
        $defaults = [
            'tagline' => 'Growing faith, people, and community together.',
            'denomination' => $faker->randomElement([
                'Non-denominational',
                'Pentecostal',
                'Baptist',
                'Methodist',
            ]),
            'website_url' => sprintf('https://%s.example.test', $church->slug),
            'default_membership_status' => MembershipStatus::Visitor->value,
            'default_membership_type' => MembershipType::Guest->value,
            'default_group_type' => GroupType::SmallGroup->value,
            'service_templates' => [
                [
                    'name' => 'Sunday Celebration',
                    'service_type' => 'Sunday Worship',
                    'day' => 0,
                    'time' => '09:00',
                    'duration' => 120,
                ],
                [
                    'name' => 'Midweek Prayer',
                    'service_type' => 'Prayer Meeting',
                    'day' => 3,
                    'time' => '18:00',
                    'duration' => 90,
                ],
            ],
        ];

        if ($overwriteExisting) {
            $church->setting()->update($defaults);

            return;
        }

        $church->setting()->firstOrCreate(['church_id' => $church->id], $defaults);
    }

    /**
     * @return Collection<int, User>
     */
    private function createStaffUsers(
        Church $church,
        Role $role,
        User $owner,
        int $count,
        Generator $faker,
        int $startingSequence,
    ): Collection {
        $staff = collect();

        for ($index = 1; $index <= $count; $index++) {
            $sequence = $startingSequence + $index;

            $staff->push(User::create([
                'name' => $faker->name(),
                'email' => sprintf(
                    'staff-%03d-%s@example.test',
                    $sequence,
                    $church->slug,
                ),
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'status' => UserStatus::ACTIVE->value,
                'church_id' => $church->id,
                'role_id' => $role->id,
                'invited_by' => $owner->id,
            ]));
        }

        return $staff;
    }

    /**
     * @return Collection<int, Family>
     */
    private function createFamilies(
        Church $church,
        User $owner,
        int $count,
        Generator $faker,
        int $startingSequence,
    ): Collection {
        $families = collect();
        $archivedIndices = collect(range(1, max(1, (int) floor($count * 0.05))))
            ->shuffle()
            ->take((int) floor($count * 0.05))
            ->all();

        for ($index = 1; $index <= $count; $index++) {
            $sequence = $startingSequence + $index;
            $isArchived = in_array($index, $archivedIndices, true);

            $families->push(Family::create([
                'church_id' => $church->id,
                'name' => sprintf('Household %03d', $sequence),
                'preferred_salutation' => null,
                'primary_phone' => $faker->boolean(80) ? $faker->numerify('080########') : null,
                'primary_email' => $faker->boolean(65)
                    ? sprintf('family-%03d-%s@example.test', $sequence, $church->slug)
                    : null,
                'address_line_one' => $faker->boolean(90) ? $faker->streetAddress() : null,
                'address_line_two' => $faker->boolean(20) ? $faker->secondaryAddress() : null,
                'city' => $faker->city(),
                'state' => $church->state,
                'country' => $church->country,
                'notes' => $faker->boolean(18) ? $faker->sentence() : null,
                'tags' => $faker->boolean(25)
                    ? [$faker->randomElement(['follow-up', 'new-family', 'leadership', 'care-needs'])]
                    : [],
                'is_archived' => $isArchived,
                'archived_at' => $isArchived
                    ? now()->subDays(random_int(10, 120))
                    : null,
                'archived_by' => $isArchived ? $owner->id : null,
            ]));
        }

        return $families;
    }

    /**
     * @param  Collection<int, User>  $users
     * @return Collection<int, User>
     */
    private function filterUsersMissingMemberProfiles(Church $church, Collection $users): Collection
    {
        $existingUserIds = Member::withoutGlobalScopes()
            ->where('church_id', $church->id)
            ->whereNotNull('user_id')
            ->whereIn('user_id', $users->pluck('id'))
            ->pluck('user_id');

        return $users
            ->reject(fn (User $user): bool => $existingUserIds->contains($user->id))
            ->values();
    }

    /**
     * @param  Collection<int, Family>  $families
     * @param  Collection<int, User>  $users
     * @return Collection<int, Member>
     */
    private function createLinkedMembersForUsers(
        Church $church,
        Collection $families,
        Collection $users,
        User $owner,
        Generator $faker,
    ): Collection {
        return $users->values()->map(function (User $user, int $index) use ($church, $families, $owner, $faker): Member {
            $family = $families[$index % $families->count()];
            [$firstName, $lastName] = $this->splitName($user->name);

            return Member::withoutGlobalScopes()->create([
                'church_id' => $church->id,
                'user_id' => $user->id,
                'family_id' => $family->id,
                'added_by' => $owner->id,
                'first_name' => $firstName,
                'last_name' => $lastName,
                'middle_name' => null,
                'gender' => $faker->randomElement(['male', 'female']),
                'date_of_birth' => $faker->dateTimeBetween('-58 years', '-24 years')->format('Y-m-d'),
                'marital_status' => $faker->randomElement(['single', 'married']),
                'occupation' => $faker->jobTitle(),
                'employer' => $faker->company(),
                'email' => $user->email,
                'phone' => $faker->numerify('080########'),
                'phone_secondary' => null,
                'address' => $family->address_line_one ?? $faker->streetAddress(),
                'city' => $family->city,
                'state' => $family->state,
                'country' => $family->country,
                'membership_status' => MembershipStatus::Active->value,
                'membership_type' => MembershipType::Full->value,
                'joined_at' => $faker->dateTimeBetween('-8 years', '-6 months')->format('Y-m-d'),
                'baptism_date' => $faker->boolean(65)
                    ? $faker->dateTimeBetween('-7 years', '-1 month')->format('Y-m-d')
                    : null,
                'baptism_type' => $faker->boolean(65)
                    ? $faker->randomElement(['immersion', 'sprinkling'])
                    : null,
                'salvation_date' => $faker->boolean(70)
                    ? $faker->dateTimeBetween('-10 years', '-1 year')->format('Y-m-d')
                    : null,
                'previous_church' => $faker->boolean(30) ? $faker->company().' Chapel' : null,
                'emergency_contact_name' => $faker->name(),
                'emergency_contact_phone' => $faker->numerify('081########'),
                'emergency_contact_relationship' => $faker->randomElement([
                    'Spouse',
                    'Sibling',
                    'Parent',
                    'Friend',
                ]),
            ]);
        });
    }

    /**
     * @param  Collection<int, Family>  $families
     * @return Collection<int, Member>
     */
    private function createGeneralMembers(
        Church $church,
        Collection $families,
        User $owner,
        int $count,
        Generator $faker,
    ): Collection {
        $members = collect();

        for ($index = 1; $index <= $count; $index++) {
            $family = $families[random_int(0, max(0, $families->count() - 1))];
            $isMinor = $faker->boolean(18);
            $lastName = $faker->lastName();
            $status = $this->randomMembershipStatus($faker);
            $type = $isMinor
                ? MembershipType::Child
                : $this->randomMembershipType($faker);

            $members->push(Member::withoutGlobalScopes()->create([
                'church_id' => $church->id,
                'user_id' => null,
                'family_id' => $family->id,
                'added_by' => $owner->id,
                'first_name' => $faker->firstName(),
                'last_name' => $lastName,
                'middle_name' => $faker->boolean(25) ? $faker->firstName() : null,
                'gender' => $faker->randomElement(['male', 'female']),
                'date_of_birth' => $faker->dateTimeBetween(
                    $isMinor ? '-17 years' : '-75 years',
                    $isMinor ? '-1 years' : '-18 years',
                )->format('Y-m-d'),
                'marital_status' => $isMinor
                    ? 'single'
                    : $faker->randomElement(['single', 'married', 'divorced']),
                'occupation' => $isMinor ? 'Student' : $faker->jobTitle(),
                'employer' => $isMinor ? null : $faker->company(),
                'email' => $isMinor && $faker->boolean(70)
                    ? null
                    : sprintf(
                        '%s.%s.%s@example.test',
                        Str::slug($faker->firstName()),
                        Str::slug($lastName),
                        Str::lower(Str::random(5)),
                    ),
                'phone' => $faker->boolean(85) ? $faker->numerify('080########') : null,
                'phone_secondary' => $faker->boolean(20) ? $faker->numerify('081########') : null,
                'address' => $family->address_line_one ?? $faker->streetAddress(),
                'city' => $family->city,
                'state' => $family->state,
                'country' => $family->country,
                'membership_status' => $status->value,
                'membership_type' => $type->value,
                'joined_at' => $faker->dateTimeBetween('-12 years', 'now')->format('Y-m-d'),
                'baptism_date' => $status === MembershipStatus::Active && ! $isMinor && $faker->boolean(60)
                    ? $faker->dateTimeBetween('-10 years', '-1 month')->format('Y-m-d')
                    : null,
                'baptism_type' => $status === MembershipStatus::Active && ! $isMinor && $faker->boolean(60)
                    ? $faker->randomElement(['immersion', 'sprinkling'])
                    : null,
                'salvation_date' => $status === MembershipStatus::Active && $faker->boolean(65)
                    ? $faker->dateTimeBetween('-12 years', '-3 months')->format('Y-m-d')
                    : null,
                'previous_church' => $faker->boolean(25) ? $faker->company().' Assembly' : null,
                'emergency_contact_name' => $faker->name(),
                'emergency_contact_phone' => $faker->numerify('081########'),
                'emergency_contact_relationship' => $faker->randomElement([
                    'Parent',
                    'Spouse',
                    'Sibling',
                    'Guardian',
                    'Friend',
                ]),
            ]));
        }

        return $members;
    }

    /**
     * @param  Collection<int, Family>  $families
     */
    private function finalizeFamilies(Collection $families, Generator $faker): void
    {
        $families->each(function (Family $family) use ($faker): void {
            $members = Member::withoutGlobalScopes()
                ->where('family_id', $family->id)
                ->orderBy('date_of_birth')
                ->get();

            if ($members->isEmpty()) {
                $family->update([
                    'name' => "{$family->name} (Unassigned)",
                ]);

                return;
            }

            $head = $members
                ->first(fn (Member $member): bool => $member->age !== null && $member->age >= 18)
                ?? $members->first();

            $familyName = sprintf('%s Family', $head->last_name);

            $family->update([
                'name' => $familyName,
                'preferred_salutation' => $faker->boolean(65)
                    ? "The {$head->last_name} Household"
                    : $family->preferred_salutation,
                'head_id' => $head?->id,
                'primary_phone' => $family->primary_phone ?? $head?->phone,
                'primary_email' => $family->primary_email ?? $head?->email,
            ]);
        });
    }

    /**
     * @param  Collection<int, Member>  $members
     * @return Collection<int, Group>
     */
    private function createGroups(
        Church $church,
        User $owner,
        Collection $members,
        int $count,
        Generator $faker,
    ): Collection {
        $activeMembers = $members
            ->filter(fn (Member $member): bool => $member->membership_status === MembershipStatus::Active)
            ->values();

        $groups = collect();

        for ($index = 1; $index <= $count; $index++) {
            $leader = $activeMembers->isNotEmpty()
                ? $activeMembers[random_int(0, $activeMembers->count() - 1)]
                : null;

            $group = Group::create([
                'church_id' => $church->id,
                'name' => sprintf(
                    '%s %s',
                    $faker->randomElement([
                        'Alpha',
                        'Grace',
                        'City',
                        'Victory',
                        'Kingdom',
                        'Faith',
                    ]),
                    $faker->randomElement([
                        'Ministry',
                        'Team',
                        'Circle',
                        'Department',
                    ]),
                ),
                'type' => $faker->randomElement(GroupType::values()),
                'description' => $faker->sentence(),
                'leader_id' => $leader?->id,
                'parent_group_id' => null,
                'is_active' => $faker->boolean(90),
                'meeting_day' => $faker->randomElement([
                    'Sunday',
                    'Monday',
                    'Tuesday',
                    'Wednesday',
                    'Thursday',
                    'Friday',
                    'Saturday',
                ]),
                'meeting_time' => $faker->time('H:i'),
                'meeting_location' => $faker->streetAddress(),
            ]);

            $groups->push($group);

            if ($activeMembers->isEmpty()) {
                continue;
            }

            $membershipCount = min(
                $activeMembers->count(),
                random_int(5, max(5, min(35, $activeMembers->count()))),
            );

            $groupMembers = $activeMembers->shuffle()->take($membershipCount);

            if ($leader !== null && ! $groupMembers->contains('id', $leader->id)) {
                $groupMembers = $groupMembers
                    ->slice(0, max(0, $membershipCount - 1))
                    ->prepend($leader)
                    ->unique('id')
                    ->values();
            }

            $rows = $groupMembers->map(function (Member $member) use ($group, $leader, $faker): array {
                return [
                    'id' => (string) Str::uuid(),
                    'group_id' => $group->id,
                    'member_id' => $member->id,
                    'role' => $leader && $member->id === $leader->id ? 'leader' : 'member',
                    'joined_at' => $faker->dateTimeBetween('-3 years', 'now')->format('Y-m-d'),
                    'left_at' => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            })->all();

            if ($rows !== []) {
                DB::table('group_member')->insert($rows);
            }
        }

        return $groups;
    }

    /**
     * @return Collection<int, Service>
     */
    private function createServices(
        Church $church,
        User $owner,
        int $count,
        Generator $faker,
    ): Collection {
        $services = collect();
        $templates = [
            ['Sunday Celebration', 'Sunday Worship'],
            ['Midweek Prayer', 'Prayer Meeting'],
            ['Leaders Huddle', 'Leadership'],
            ['Youth Encounter', 'Youth Service'],
        ];

        for ($index = 0; $index < $count; $index++) {
            [$name, $type] = $templates[$index % count($templates)];

            $services->push(Service::create([
                'church_id' => $church->id,
                'name' => $name.' '.now()->subWeeks($count - $index)->format('M j'),
                'service_type' => $type,
                'service_date' => now()
                    ->subWeeks($count - $index)
                    ->setTime(random_int(8, 18), $faker->randomElement([0, 30])),
                'created_by' => $owner->id,
            ]));
        }

        return $services;
    }

    /**
     * @param  Collection<int, Service>  $services
     * @param  Collection<int, Member>  $members
     */
    private function createAttendance(
        Church $church,
        User $owner,
        Collection $services,
        Collection $members,
        Generator $faker,
    ): int {
        $activeMembers = $members
            ->filter(fn (Member $member): bool => $member->membership_status === MembershipStatus::Active)
            ->values();

        if ($activeMembers->isEmpty()) {
            return 0;
        }

        $count = 0;

        $services->each(function (Service $service) use ($church, $owner, $activeMembers, $faker, &$count): void {
            $attendanceTarget = max(
                1,
                (int) floor($activeMembers->count() * random_int(55, 90) / 100),
            );

            $rows = $activeMembers
                ->shuffle()
                ->take($attendanceTarget)
                ->map(function (Member $member) use ($church, $service, $owner, $faker): array {
                    return [
                        'id' => (string) Str::uuid(),
                        'church_id' => $church->id,
                        'service_id' => $service->id,
                        'member_id' => $member->id,
                        'status' => $this->randomAttendanceStatus($faker)->value,
                        'marked_by' => $owner->id,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                })
                ->all();

            if ($rows !== []) {
                DB::table('attendance')->insert($rows);
                $count += count($rows);
            }
        });

        return $count;
    }

    /**
     * @param  Collection<int, User>  $authors
     * @param  Collection<int, Member>  $members
     */
    private function createMemberNotes(
        Church $church,
        Collection $authors,
        Collection $members,
        int $count,
        Generator $faker,
    ): int {
        if ($members->isEmpty() || $authors->isEmpty()) {
            return 0;
        }

        $rows = [];

        for ($index = 0; $index < $count; $index++) {
            /** @var Member $member */
            $member = $members[random_int(0, $members->count() - 1)];
            /** @var User $author */
            $author = $authors[random_int(0, $authors->count() - 1)];

            $rows[] = [
                'id' => (string) Str::uuid(),
                'church_id' => $church->id,
                'member_id' => $member->id,
                'author_id' => $author->id,
                'type' => $faker->randomElement([
                    'pastoral',
                    'follow_up',
                    'administrative',
                ]),
                'content' => $faker->paragraph(),
                'is_private' => $faker->boolean(35),
                'created_at' => now()->subDays(random_int(0, 120)),
                'updated_at' => now(),
            ];
        }

        DB::table('member_notes')->insert($rows);

        return count($rows);
    }

    /**
     * @return Collection<int, Invitation>
     */
    private function createInvitations(
        Church $church,
        User $owner,
        Role $staffRole,
        int $count,
        Generator $faker,
        int $startingSequence,
    ): Collection {
        $invitations = collect();

        for ($index = 1; $index <= $count; $index++) {
            $sequence = $startingSequence + $index;

            $invitations->push(Invitation::create([
                'church_id' => $church->id,
                'invited_by' => $owner->id,
                'accepted_by' => null,
                'email' => sprintf(
                    'invite-%03d-%s@example.test',
                    $sequence,
                    $church->slug,
                ),
                'role_id' => $staffRole->id,
                'note' => $faker->boolean(40)
                    ? $faker->sentence()
                    : null,
                'token' => Str::random(64),
                'expires_at' => now()->addDays(random_int(3, 14)),
                'accepted_at' => null,
            ]));
        }

        return $invitations;
    }

    private function randomMembershipStatus(Generator $faker): MembershipStatus
    {
        return match (random_int(1, 100)) {
            1, 2, 3, 4, 5 => MembershipStatus::Inactive,
            6, 7, 8 => MembershipStatus::Transferred,
            9 => MembershipStatus::Deceased,
            10, 11, 12, 13, 14, 15, 16 => MembershipStatus::Prospect,
            17, 18, 19, 20, 21, 22, 23, 24, 25 => MembershipStatus::Visitor,
            default => MembershipStatus::Active,
        };
    }

    private function randomMembershipType(Generator $faker): MembershipType
    {
        return $faker->randomElement([
            MembershipType::Full,
            MembershipType::Full,
            MembershipType::Associate,
            MembershipType::Guest,
        ]);
    }

    private function randomAttendanceStatus(Generator $faker): AttendanceStatus
    {
        return match (random_int(1, 100)) {
            1, 2, 3, 4, 5, 6 => AttendanceStatus::ABSENT,
            7, 8, 9, 10, 11, 12 => AttendanceStatus::LATE,
            13, 14 => AttendanceStatus::EXCUSED,
            default => AttendanceStatus::PRESENT,
        };
    }

    /**
     * @return array{0:string,1:string}
     */
    private function splitName(string $fullName): array
    {
        $segments = preg_split('/\s+/', trim($fullName)) ?: [];
        $firstName = $segments[0] ?? 'Demo';
        $lastName = $segments[count($segments) - 1] ?? 'User';

        return [$firstName, $lastName];
    }
}

<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Church;
use App\Models\Member;
use App\Models\User;
use App\Services\Seeding\OrganizationDataSeeder;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Throwable;

#[Signature(
    'app:seed-organization-data
        {--church-id= : Existing church UUID to seed into instead of creating a new church}
        {--church-name=Ekklesia Demo Church : Name of the organization to create}
        {--owner-name=Demo Owner : Owner name for the seeded church}
        {--owner-email=owner@example.test : Owner login email}
        {--owner-password=password : Owner login password}
        {--staff=8 : Number of staff users to create}
        {--families=80 : Number of families to create}
        {--members=320 : Total number of members to create}
        {--groups=14 : Number of groups to create}
        {--services=24 : Number of services to create}
        {--notes=160 : Number of member notes to create}
        {--invitations=12 : Number of pending invitations to create}
        {--seed=20260425 : Random seed for repeatable local data generation}'
)]
#[Description('Seed a realistic organization dataset into a new or existing church with linked staff, families, members, groups, services, attendance, notes, and invitations.')]
class SeedOrganizationDataCommand extends Command
{
    public function __construct(private readonly OrganizationDataSeeder $organizationDataSeeder)
    {
        parent::__construct();
    }

    public function handle(): int
    {
        $config = $this->validatedConfig();

        if ($config === null) {
            return self::FAILURE;
        }

        $this->components->info('Seeding organization data...');

        try {
            $result = $this->organizationDataSeeder->seed($config);
        } catch (Throwable $throwable) {
            $this->components->error($throwable->getMessage());

            report($throwable);

            return self::FAILURE;
        }

        $this->newLine();
        $this->components->info('Organization dataset created successfully.');
        $this->table(
            ['Entity', 'Count'],
            [
                ['Staff users', $result['counts']['staff']],
                ['Families', $result['counts']['families']],
                ['Members', $result['counts']['members']],
                ['Groups', $result['counts']['groups']],
                ['Services', $result['counts']['services']],
                ['Attendance rows', $result['counts']['attendance']],
                ['Member notes', $result['counts']['notes']],
                ['Invitations', $result['counts']['invitations']],
            ],
        );

        $this->newLine();
        $this->line(sprintf('Church: %s', $result['church']->name));
        $this->line(sprintf('Slug: %s', $result['church']->slug));
        $this->line(sprintf('Owner email: %s', $result['owner']->email));

        if ($result['owner_was_created']) {
            $this->line(sprintf('Owner password: %s', $config['owner_password']));
        } else {
            $this->line('Owner password: unchanged (existing owner reused)');
        }

        return self::SUCCESS;
    }

    /**
     * @return array{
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
     * }|null
     */
    private function validatedConfig(): ?array
    {
        $staffCount = max((int) $this->option('staff'), 0);
        $familyCount = max((int) $this->option('families'), 1);
        $memberCount = max((int) $this->option('members'), 1);
        $groupCount = max((int) $this->option('groups'), 0);
        $serviceCount = max((int) $this->option('services'), 0);
        $noteCount = max((int) $this->option('notes'), 0);
        $invitationCount = max((int) $this->option('invitations'), 0);
        $ownerEmail = trim((string) $this->option('owner-email')) ?: 'owner@example.test';
        $churchId = trim((string) $this->option('church-id')) ?: null;
        $minimumMembers = $staffCount + 1;

        if ($churchId !== null) {
            $church = Church::withoutGlobalScopes()->find($churchId);

            if ($church === null) {
                $this->components->error(sprintf(
                    'The church id [%s] does not exist.',
                    $churchId,
                ));

                return null;
            }

            $ownerRequiresMemberProfile = $church->owner_id === null
                || ! Member::withoutGlobalScopes()
                    ->where('church_id', $church->id)
                    ->where('user_id', $church->owner_id)
                    ->exists();

            $minimumMembers = $staffCount + ($ownerRequiresMemberProfile ? 1 : 0);

            if (
                $church->owner_id === null
                && User::query()->where('email', $ownerEmail)
                    ->where(function ($query) use ($church): void {
                        $query->whereNotNull('church_id')
                            ->where('church_id', '!=', $church->id);
                    })
                    ->exists()
            ) {
                $this->components->error(sprintf(
                    'The owner email [%s] is already in use by another church. Pass a different --owner-email value.',
                    $ownerEmail,
                ));

                return null;
            }
        }

        if ($memberCount < $minimumMembers) {
            $this->components->error(sprintf(
                'The members option must be at least %d so the owner and staff users can be linked to member records.',
                $minimumMembers,
            ));

            return null;
        }

        if (
            $churchId === null
            && User::query()->where('email', $ownerEmail)->exists()
        ) {
            $this->components->error(sprintf(
                'The owner email [%s] is already in use. Pass a different --owner-email value.',
                $ownerEmail,
            ));

            return null;
        }

        return [
            'church_id' => $churchId,
            'church_name' => trim((string) $this->option('church-name')) ?: 'Ekklesia Demo Church',
            'owner_name' => trim((string) $this->option('owner-name')) ?: 'Demo Owner',
            'owner_email' => $ownerEmail,
            'owner_password' => (string) $this->option('owner-password'),
            'staff_count' => $staffCount,
            'family_count' => $familyCount,
            'member_count' => $memberCount,
            'group_count' => $groupCount,
            'service_count' => $serviceCount,
            'note_count' => $noteCount,
            'invitation_count' => $invitationCount,
            'seed' => (int) $this->option('seed'),
        ];
    }
}

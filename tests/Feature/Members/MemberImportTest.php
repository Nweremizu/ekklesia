<?php

declare(strict_types=1);

use App\Models\Member;
use App\Permissions\Permission;
use App\Services\Members\MemberImportService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Inertia\Testing\AssertableInertia;

uses(RefreshDatabase::class);

// ---------------------------------------------------------------------------
// MemberImportService unit tests
// ---------------------------------------------------------------------------

function makeCsv(string $content): string
{
    $path = tempnam(sys_get_temp_dir(), 'ekklesia_import_test_');
    file_put_contents($path, $content);

    return $path;
}

test('import service creates members from valid CSV rows', function () {
    $user = createChurchUser();

    $csv = makeCsv(<<<'CSV'
        First Name,Last Name,Email,Phone,Gender,Membership Status,Membership Type,Joined At
        Ada,Okafor,ada@example.test,08011111111,Female,active,full,2026-01-15
        Bola,Adeyemi,,08022222222,Male,visitor,guest,
        CSV);

    $service = new MemberImportService;
    $result = $service->import($csv, $user);

    expect($result['imported'])->toBe(2)
        ->and($result['skipped'])->toBe(0)
        ->and($result['errors'])->toBe(0);

    expect(Member::withoutGlobalScopes()->where('church_id', $user->church_id)->count())->toBe(2);

    $ada = Member::withoutGlobalScopes()->where('email', 'ada@example.test')->firstOrFail();
    expect($ada->first_name)->toBe('Ada')
        ->and($ada->last_name)->toBe('Okafor')
        ->and($ada->gender)->toBe('female')
        ->and($ada->joined_at->toDateString())->toBe('2026-01-15');
});

test('import service normalises alternative column header spellings', function () {
    $user = createChurchUser();

    $csv = makeCsv(<<<'CSV'
        first_name,last_name,Email Address,Mobile
        Chika,Eze,chika@example.test,08033333333
        CSV);

    $result = (new MemberImportService)->import($csv, $user);

    expect($result['imported'])->toBe(1);

    $member = Member::withoutGlobalScopes()->where('email', 'chika@example.test')->firstOrFail();
    expect($member->phone)->toBe('08033333333');
});

test('import service skips rows whose email matches an existing member', function () {
    $user = createChurchUser();
    $church = $user->church;

    createChurchMember(['email' => 'existing@example.test'], $church);

    $csv = makeCsv(<<<'CSV'
        First Name,Last Name,Email
        New,Person,existing@example.test
        CSV);

    $result = (new MemberImportService)->import($csv, $user);

    expect($result['imported'])->toBe(0)
        ->and($result['skipped'])->toBe(1)
        ->and($result['rows'][0]['outcome'])->toBe('duplicate')
        ->and($result['rows'][0]['reason'])->toBe('email');
});

test('import service skips rows whose first name, last name and phone match an existing member', function () {
    $user = createChurchUser();
    $church = $user->church;

    createChurchMember(['first_name' => 'Tunde', 'last_name' => 'Bakare', 'phone' => '08044444444'], $church);

    $csv = makeCsv(<<<'CSV'
        First Name,Last Name,Phone
        Tunde,Bakare,08044444444
        CSV);

    $result = (new MemberImportService)->import($csv, $user);

    expect($result['imported'])->toBe(0)
        ->and($result['skipped'])->toBe(1)
        ->and($result['rows'][0]['reason'])->toBe('name_and_phone');
});

test('import service deduplicates within a single file so a repeated email is only imported once', function () {
    $user = createChurchUser();

    $csv = makeCsv(<<<'CSV'
        First Name,Last Name,Email
        Ada,Okafor,dup@example.test
        Ada,Okafor,dup@example.test
        CSV);

    $result = (new MemberImportService)->import($csv, $user);

    expect($result['imported'])->toBe(1)
        ->and($result['skipped'])->toBe(1);
});

test('import service records an error for rows missing required first name or last name', function () {
    $user = createChurchUser();

    $csv = makeCsv(<<<'CSV'
        First Name,Last Name,Email
        ,Missing,no-fname@example.test
        NoLast,,no-lname@example.test
        CSV);

    $result = (new MemberImportService)->import($csv, $user);

    expect($result['imported'])->toBe(0)
        ->and($result['errors'])->toBe(2)
        ->and($result['rows'][0]['outcome'])->toBe('error')
        ->and($result['rows'][0]['errors'])->toHaveKey('first_name')
        ->and($result['rows'][1]['errors'])->toHaveKey('last_name');
});

test('import service records an error for rows with an invalid email format', function () {
    $user = createChurchUser();

    $csv = makeCsv(<<<'CSV'
        First Name,Last Name,Email
        Ada,Okafor,not-an-email
        CSV);

    $result = (new MemberImportService)->import($csv, $user);

    expect($result['errors'])->toBe(1)
        ->and($result['rows'][0]['errors'])->toHaveKey('email');
});

test('import service falls back to active status and full type when columns are absent', function () {
    $user = createChurchUser();

    $csv = makeCsv(<<<'CSV'
        First Name,Last Name
        Kemi,Ojo
        CSV);

    (new MemberImportService)->import($csv, $user);

    $member = Member::withoutGlobalScopes()
        ->where('church_id', $user->church_id)
        ->where('first_name', 'Kemi')
        ->firstOrFail();

    expect($member->membership_status->value)->toBe('active')
        ->and($member->membership_type->value)->toBe('full');
});

test('import service returns empty result when no first_name or last_name column is detected', function () {
    $user = createChurchUser();

    $csv = makeCsv("Email,Phone\nfoo@bar.com,123\n");

    $result = (new MemberImportService)->import($csv, $user);

    expect($result['imported'])->toBe(0)
        ->and($result['rows'])->toBeEmpty();
});

test('import service stops after MAX_ROWS and does not import beyond the limit', function () {
    $user = createChurchUser();

    $rows = "First Name,Last Name\n";

    for ($i = 1; $i <= MemberImportService::MAX_ROWS + 10; $i++) {
        $rows .= "Member{$i},Test\n";
    }

    $csv = makeCsv($rows);

    $result = (new MemberImportService)->import($csv, $user);

    expect($result['imported'])->toBe(MemberImportService::MAX_ROWS);
});

// ---------------------------------------------------------------------------
// MemberImportController HTTP tests
// ---------------------------------------------------------------------------

test('import page renders for users with member create permission', function () {
    $user = createChurchUser();

    $this->actingAs($user)
        ->get(route('members.import.create'))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('app/members/import')
            ->where('can.import', true)
            ->where('result', null)
        );
});

test('import page is forbidden for users without member create permission', function () {
    $user = createChurchRoleUser([Permission::MEMBERS_VIEW]);

    $this->actingAs($user)
        ->get(route('members.import.create'))
        ->assertForbidden();
});

test('import store processes the uploaded CSV and redirects with results', function () {
    $user = createChurchUser();

    $csvContent = "First Name,Last Name,Email\nAda,Okafor,ada2@example.test\n";
    $file = UploadedFile::fake()->createWithContent('members.csv', $csvContent);

    $this->actingAs($user)
        ->post(route('members.import.store'), ['file' => $file])
        ->assertRedirect(route('members.import.create'))
        ->assertSessionHas('success')
        ->assertSessionHas('import_result');

    expect(Member::withoutGlobalScopes()->where('email', 'ada2@example.test')->exists())->toBeTrue();
});

test('import store requires a CSV file to be uploaded', function () {
    $user = createChurchUser();

    $this->actingAs($user)
        ->from(route('members.import.create'))
        ->post(route('members.import.store'), [])
        ->assertRedirect(route('members.import.create'))
        ->assertSessionHasErrors('file');
});

test('import store rejects non-CSV files', function () {
    $user = createChurchUser();

    $file = UploadedFile::fake()->create('members.xlsx', 50, 'application/vnd.ms-excel');

    $this->actingAs($user)
        ->from(route('members.import.create'))
        ->post(route('members.import.store'), ['file' => $file])
        ->assertRedirect(route('members.import.create'))
        ->assertSessionHasErrors('file');
});

test('import store is forbidden for users without member create permission', function () {
    $user = createChurchRoleUser([Permission::MEMBERS_VIEW]);
    $file = UploadedFile::fake()->createWithContent('members.csv', "First Name,Last Name\n");

    $this->actingAs($user)
        ->post(route('members.import.store'), ['file' => $file])
        ->assertForbidden();
});

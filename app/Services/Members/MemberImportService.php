<?php

declare(strict_types=1);

namespace App\Services\Members;

use App\Enums\MembershipStatus;
use App\Enums\MembershipType;
use App\Models\Member;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use SplFileObject;

class MemberImportService
{
    public const int MAX_ROWS = 500;

    /**
     * Column name aliases — maps any accepted header spelling to a canonical key.
     *
     * @var array<string, string>
     */
    private const array COLUMN_MAP = [
        'first name' => 'first_name',
        'first_name' => 'first_name',
        'last name' => 'last_name',
        'last_name' => 'last_name',
        'email' => 'email',
        'email address' => 'email',
        'phone' => 'phone',
        'phone number' => 'phone',
        'mobile' => 'phone',
        'gender' => 'gender',
        'date of birth' => 'date_of_birth',
        'date_of_birth' => 'date_of_birth',
        'dob' => 'date_of_birth',
        'status' => 'membership_status',
        'membership status' => 'membership_status',
        'membership_status' => 'membership_status',
        'type' => 'membership_type',
        'membership type' => 'membership_type',
        'membership_type' => 'membership_type',
        'joined at' => 'joined_at',
        'joined_at' => 'joined_at',
        'join date' => 'joined_at',
    ];

    /**
     * Process a CSV file and import members for the given user's church.
     *
     * @return array{imported:int,skipped:int,errors:int,rows:list<array{row:int,outcome:string,name:string,reason?:string,errors?:array<string,string[]>}>}
     */
    public function import(string $filePath, User $importer): array
    {
        $church = $importer->church;

        if (! $church) {
            return $this->emptyResult();
        }

        $file = new SplFileObject($filePath, 'r');
        $file->setFlags(SplFileObject::READ_CSV | SplFileObject::SKIP_EMPTY | SplFileObject::DROP_NEW_LINE);

        $headerRow = $file->current();
        $file->next();

        if (! is_array($headerRow) || empty(array_filter($headerRow))) {
            return $this->emptyResult();
        }

        $columnIndex = $this->parseHeader($headerRow);

        if (! isset($columnIndex['first_name'], $columnIndex['last_name'])) {
            return $this->emptyResult();
        }

        // Pre-load existing emails and name+phone fingerprints for duplicate detection.
        $existingEmails = Member::withoutGlobalScopes()
            ->where('church_id', $church->id)
            ->whereNotNull('email')
            ->pluck('email')
            ->map(fn (string $e): string => Str::lower(trim($e)))
            ->flip()
            ->all();

        $existingFingerprints = Member::withoutGlobalScopes()
            ->where('church_id', $church->id)
            ->get(['first_name', 'last_name', 'phone'])
            ->mapWithKeys(fn (Member $m): array => [
                $this->namePhoneFingerprint($m->first_name, $m->last_name, $m->phone) => true,
            ])
            ->all();

        $imported = 0;
        $skipped = 0;
        $errors = 0;
        $rows = [];
        $rowNumber = 1;

        while (! $file->eof()) {
            $rawRow = $file->current();
            $file->next();

            if (! is_array($rawRow) || empty(array_filter($rawRow))) {
                continue;
            }

            if ($rowNumber > self::MAX_ROWS) {
                break;
            }

            $rowNumber++;
            $data = $this->extractRow($rawRow, $columnIndex);
            $displayName = trim(($data['first_name'] ?? '').' '.($data['last_name'] ?? ''));

            $validationErrors = $this->validateRow($data);

            if ($validationErrors !== []) {
                $errors++;
                $rows[] = [
                    'row' => $rowNumber,
                    'outcome' => 'error',
                    'name' => $displayName ?: "Row {$rowNumber}",
                    'errors' => $validationErrors,
                ];

                continue;
            }

            $duplicateReason = $this->detectDuplicate($data, $existingEmails, $existingFingerprints);

            if ($duplicateReason !== null) {
                $skipped++;
                $rows[] = [
                    'row' => $rowNumber,
                    'outcome' => 'duplicate',
                    'name' => $displayName,
                    'reason' => $duplicateReason,
                ];

                continue;
            }

            Member::withoutGlobalScopes()->create([
                'church_id' => $church->id,
                'added_by' => $importer->id,
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'email' => isset($data['email']) ? Str::lower(trim($data['email'])) : null,
                'phone' => $data['phone'] ?? null,
                'gender' => $this->normalizeGender($data['gender'] ?? null),
                'date_of_birth' => $this->parseDate($data['date_of_birth'] ?? null),
                'membership_status' => $this->normalizeStatus($data['membership_status'] ?? null),
                'membership_type' => $this->normalizeType($data['membership_type'] ?? null),
                'joined_at' => $this->parseDate($data['joined_at'] ?? null),
                'marital_status' => 'unspecified',
            ]);

            // Add to in-memory fingerprint sets so later rows in the same file are deduplicated.
            if (! empty($data['email'])) {
                $existingEmails[Str::lower(trim($data['email']))] = true;
            }

            $fp = $this->namePhoneFingerprint($data['first_name'], $data['last_name'], $data['phone'] ?? null);
            $existingFingerprints[$fp] = true;

            $imported++;
            $rows[] = [
                'row' => $rowNumber,
                'outcome' => 'imported',
                'name' => $displayName,
            ];
        }

        return compact('imported', 'skipped', 'errors', 'rows');
    }

    /**
     * @param  array<int, mixed>  $rawRow
     * @return array<string, int>
     */
    private function parseHeader(array $rawRow): array
    {
        $map = [];

        foreach ($rawRow as $index => $cell) {
            $normalized = Str::lower(trim((string) $cell));
            $canonical = self::COLUMN_MAP[$normalized] ?? null;

            if ($canonical !== null && ! isset($map[$canonical])) {
                $map[$canonical] = $index;
            }
        }

        return $map;
    }

    /**
     * @param  array<int, mixed>  $rawRow
     * @param  array<string, int>  $columnIndex
     * @return array<string, string|null>
     */
    private function extractRow(array $rawRow, array $columnIndex): array
    {
        $data = [];

        foreach ($columnIndex as $key => $index) {
            $value = isset($rawRow[$index]) ? trim((string) $rawRow[$index]) : null;
            $data[$key] = ($value === '') ? null : $value;
        }

        return $data;
    }

    /**
     * @param  array<string, string|null>  $data
     * @return array<string, string[]>
     */
    private function validateRow(array $data): array
    {
        $errs = [];

        if (empty($data['first_name'])) {
            $errs['first_name'] = ['First name is required.'];
        } elseif (mb_strlen($data['first_name']) > 100) {
            $errs['first_name'] = ['First name must not exceed 100 characters.'];
        }

        if (empty($data['last_name'])) {
            $errs['last_name'] = ['Last name is required.'];
        } elseif (mb_strlen($data['last_name']) > 100) {
            $errs['last_name'] = ['Last name must not exceed 100 characters.'];
        }

        if (! empty($data['email']) && ! filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errs['email'] = ['Email address is not valid.'];
        }

        if (! empty($data['date_of_birth']) && ! $this->parseDate($data['date_of_birth'])) {
            $errs['date_of_birth'] = ['Date of birth is not a valid date.'];
        }

        if (! empty($data['joined_at']) && ! $this->parseDate($data['joined_at'])) {
            $errs['joined_at'] = ['Joined at is not a valid date.'];
        }

        return $errs;
    }

    /**
     * Returns the duplicate reason string if this row is a duplicate, or null if it is new.
     *
     * @param  array<string, string|null>  $data
     * @param  array<string, mixed>  $existingEmails
     * @param  array<string, mixed>  $existingFingerprints
     */
    private function detectDuplicate(
        array $data,
        array $existingEmails,
        array $existingFingerprints,
    ): ?string {
        if (! empty($data['email'])) {
            $normalizedEmail = Str::lower(trim($data['email']));

            if (isset($existingEmails[$normalizedEmail])) {
                return 'email';
            }
        }

        $fp = $this->namePhoneFingerprint(
            $data['first_name'] ?? '',
            $data['last_name'] ?? '',
            $data['phone'] ?? null,
        );

        if (! empty($data['phone']) && isset($existingFingerprints[$fp])) {
            return 'name_and_phone';
        }

        return null;
    }

    private function namePhoneFingerprint(string $firstName, string $lastName, ?string $phone): string
    {
        return Str::lower(trim($firstName)).'|'.Str::lower(trim($lastName)).'|'.Str::lower(trim($phone ?? ''));
    }

    private function normalizeStatus(?string $value): string
    {
        if ($value === null) {
            return MembershipStatus::Active->value;
        }

        $normalized = Str::lower(trim($value));

        foreach (MembershipStatus::cases() as $case) {
            if (Str::lower($case->value) === $normalized || Str::lower($case->label()) === $normalized) {
                return $case->value;
            }
        }

        return MembershipStatus::Active->value;
    }

    private function normalizeType(?string $value): string
    {
        if ($value === null) {
            return MembershipType::Full->value;
        }

        $normalized = Str::lower(trim($value));

        foreach (MembershipType::cases() as $case) {
            if (Str::lower($case->value) === $normalized) {
                return $case->value;
            }
        }

        return MembershipType::Full->value;
    }

    private function normalizeGender(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $normalized = Str::lower(trim($value));

        return match ($normalized) {
            'male', 'm' => 'male',
            'female', 'f' => 'female',
            'other' => 'other',
            default => null,
        };
    }

    private function parseDate(?string $value): ?string
    {
        if ($value === null || trim($value) === '') {
            return null;
        }

        try {
            return Carbon::parse($value)->toDateString();
        } catch (\Throwable) {
            return null;
        }
    }

    /**
     * @return array{imported:int,skipped:int,errors:int,rows:list<never>}
     */
    private function emptyResult(): array
    {
        return ['imported' => 0, 'skipped' => 0, 'errors' => 0, 'rows' => []];
    }
}

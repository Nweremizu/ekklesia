<?php

namespace Database\Factories;

use App\Enums\AttendanceStatus;
use App\Models\Attendance;

/**
 * @extends Factory<Attendance>
 */

use App\Models\Church;
use App\Models\Member;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use RuntimeException;

class AttendanceFactory extends Factory
{
    public function definition(): array
    {
        return [
            'church_id' => Church::factory(),
            'service_id' => Service::factory(),
            'member_id' => Member::factory(),
            'status' => $this->faker->randomElement(AttendanceStatus::values()),
            'marked_by' => User::factory(),
        ];
    }

    public function forChurch(string $churchId): static
    {
        return $this
            ->state(function () use ($churchId): array {
                $markedBy = User::query()
                    ->where('church_id', $churchId)
                    ->value('id');

                $service = Service::factory()->create([
                    'church_id' => $churchId,
                    'created_by' => $markedBy,
                ]);

                $firstActiveMemberId = Member::query()
                    ->withoutGlobalScopes()
                    ->where('church_id', $churchId)
                    ->active()
                    ->value('id');

                if ($firstActiveMemberId === null) {
                    throw new RuntimeException("No active members found for church [{$churchId}].");
                }

                return [
                    'church_id' => $churchId,
                    'service_id' => $service->id,
                    'member_id' => $firstActiveMemberId,
                    'marked_by' => $markedBy,
                ];
            })
            ->afterCreating(function (Attendance $attendance): void {
                Member::query()
                    ->withoutGlobalScopes()
                    ->where('church_id', $attendance->church_id)
                    ->active()
                    ->where('id', '!=', $attendance->member_id)
                    ->pluck('id')
                    ->each(function (string $memberId) use ($attendance): void {
                        Attendance::query()->create([
                            'church_id' => $attendance->church_id,
                            'service_id' => $attendance->service_id,
                            'member_id' => $memberId,
                            'status' => fake()->randomElement(AttendanceStatus::values()),
                            'marked_by' => $attendance->marked_by,
                        ]);
                    });
            });
    }
}

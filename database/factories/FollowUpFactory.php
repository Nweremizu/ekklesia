<?php

namespace Database\Factories;

use App\Enums\FollowUpPriority;
use App\Enums\FollowUpStatus;
use App\Enums\FollowUpType;
use App\Enums\PipelineStage;
use App\Models\FollowUp;
use App\Models\Member;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

/**
 * @extends Factory<FollowUp>
 */
class FollowUpFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $churchId = Auth::user()?->church_id ?? (string) Str::uuid();

        return [
            'id' => (string) Str::uuid(),
            'church_id' => $churchId,
            'member_id' => Member::factory(),
            'assigned_to' => null,
            'created_by' => null,
            'completed_by' => null,
            'type' => $this->faker->randomElement(FollowUpType::cases())->value,
            'priority' => FollowUpPriority::Normal->value,
            'status' => FollowUpStatus::Pending->value,
            'subject' => $this->faker->optional()->sentence(4),
            'notes' => $this->faker->optional()->paragraph(),
            'outcome_notes' => null,
            'due_date' => now()->addDays($this->faker->numberBetween(1, 14))->toDateString(),
            'completed_at' => null,
            'pipeline_stage_at_creation' => PipelineStage::FirstTimer->value,
        ];
    }

    public function pending(): static
    {
        return $this->state(fn () => [
            'status' => FollowUpStatus::Pending->value,
            'completed_at' => null,
            'completed_by' => null,
        ]);
    }

    public function completed(): static
    {
        return $this->state(fn () => [
            'status' => FollowUpStatus::Completed->value,
            'completed_at' => now(),
        ]);
    }

    public function overdue(): static
    {
        return $this->state(fn () => [
            'status' => FollowUpStatus::Pending->value,
            'due_date' => now()->subDays(3)->toDateString(),
            'completed_at' => null,
        ]);
    }

    public function urgent(): static
    {
        return $this->state(fn () => [
            'priority' => FollowUpPriority::Urgent->value,
        ]);
    }
}

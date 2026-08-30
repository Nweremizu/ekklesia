<?php

namespace Database\Factories;

use App\Enums\PipelineStage;
use App\Enums\ReferralSource;
use App\Models\Church;
use App\Models\Member;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

/**
 * @extends Factory<Member>
 */
class MemberFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            // UUID
            'id' => (string) Str::uuid(),

            // Keep generated members in the current tenant during feature tests.
            'church_id' => Auth::user()?->church_id ?? Church::factory(),

            // Optional relationships
            'user_id' => null,
            'family_id' => null,
            'added_by' => null,

            // Member number (can be overridden later)
            'member_number' => 'MBR-'.$this->faker->unique()->numberBetween(1000, 9999),

            // Identity
            'first_name' => $this->faker->firstName(),
            'last_name' => $this->faker->lastName(),
            'middle_name' => $this->faker->optional()->firstName(),
            'gender' => $this->faker->randomElement(['male', 'female']),
            'date_of_birth' => $this->faker->date(),

            // Social
            'marital_status' => $this->faker->randomElement([
                'single',
                'married',
                'divorced',
            ]),
            'occupation' => $this->faker->jobTitle(),
            'employer' => $this->faker->company(),

            // Contact
            'email' => $this->faker->unique()->safeEmail(),
            'phone' => $this->faker->phoneNumber(),
            'address' => $this->faker->address(),
            'city' => $this->faker->city(),
            'state' => $this->faker->state(),
            'country' => $this->faker->country(),

            // Membership
            'membership_status' => $this->faker->randomElement([
                'visitor',
                'active',
                'inactive',
            ]),
            'membership_type' => $this->faker->randomElement([
                'guest',
                'full',
                'associate',
            ]),
            'joined_at' => now(),

            // Emergency
            'emergency_contact_name' => $this->faker->name(),
            'emergency_contact_phone' => $this->faker->phoneNumber(),
            'emergency_contact_relationship' => 'Sibling',
        ];
    }

    public function visitor(): static
    {
        return $this->state(fn () => [
            'membership_status' => 'visitor',
            'pipeline_stage' => PipelineStage::FirstTimer->value,
            'first_visit_at' => now()->subWeeks(2)->toDateString(),
            'referral_source' => ReferralSource::Friend->value,
        ]);
    }
}

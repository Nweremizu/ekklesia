<?php

namespace Database\Factories;

use App\Models\Church;
use App\Models\Family;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Family>
 */
class FamilyFactory extends Factory
{
    public function definition(): array
    {
        return [
            'church_id' => Church::factory(),
            'name' => fake()->lastName().' Family',
            'preferred_salutation' => fake()->randomElement(['The family of', 'Household of', null]),
            'primary_phone' => fake()->e164PhoneNumber(),
            'primary_email' => fake()->safeEmail(),
            'address_line_one' => fake()->streetAddress(),
            'address_line_two' => null,
            'city' => fake()->city(),
            'state' => fake()->state(),
            'country' => fake()->country(),
            'notes' => fake()->optional()->sentence(),
            'tags' => [],
            'head_id' => null,
            'is_archived' => false,
            'archived_at' => null,
            'archived_by' => null,
        ];
    }
}

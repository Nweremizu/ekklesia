<?php

namespace Database\Factories;

use App\Enums\GroupType;
use App\Models\Group;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Group>
 */
class GroupFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'id' => (string) Str::uuid(),
            'church_id' => null,
            'name' => $this->faker->unique()->words(2, true).' '.$this->faker->randomElement(['Ministry', 'Team', 'Group']),
            'type' => $this->faker->randomElement(GroupType::values()),
            'description' => $this->faker->optional()->sentence(),
            'leader_id' => null,
            'parent_group_id' => null,
            'is_active' => true,
            'meeting_day' => $this->faker->optional()->randomElement([
                'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
            ]),
            'meeting_time' => $this->faker->optional()->time('H:i'),
            'meeting_location' => $this->faker->optional()->streetAddress(),
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['is_active' => false]);
    }
}

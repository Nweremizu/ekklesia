<?php

namespace Database\Factories;

use App\Models\Church;
use App\Models\Service;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Service>
 */
class ServiceFactory extends Factory
{
    public function definition(): array
    {
        $name = $this->faker->sentence(3);

        return [
            'church_id' => Church::factory(),
            'name' => $name,
            'service_type' => $name,
            'service_date' => $this->faker->dateTimeBetween('-1 month', 'now'),
            'created_by' => User::factory(),
        ];
    }
}

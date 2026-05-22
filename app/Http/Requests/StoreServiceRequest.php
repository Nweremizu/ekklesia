<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Models\ChurchSetting;
use App\Models\Service;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Http\FormRequest;
use Override;
use Throwable;

class StoreServiceRequest extends FormRequest
{
    private ?ChurchSetting $cachedChurchSetting = null;

    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return $this->user()->can('create', Service::class);
    }

    #[Override]
    protected function prepareForValidation(): void
    {
        $name = $this->input('name');
        $serviceType = $this->input('service_type');
        $church = $this->user()?->church;
        $setting = $this->churchSetting();
        $timezone = $church?->timezone ?? config('app.timezone', 'UTC');

        if (is_string($name)) {
            $this->merge(['name' => trim($name)]);
        }

        if (is_string($serviceType)) {
            $this->merge(['service_type' => trim($serviceType)]);
        }

        if ($this->filled('service_date')) {
            $normalizedServiceDate = $this->normalizeServiceDate(
                (string) $this->input('service_date'),
                $timezone,
            );

            if ($normalizedServiceDate !== null) {
                $this->merge(['service_date' => $normalizedServiceDate]);
            }

            return;
        }

        $serviceDate = CarbonImmutable::now($timezone);
        $defaultServiceTime = $setting?->default_service_time?->format('H:i');

        if (is_string($defaultServiceTime) && $defaultServiceTime !== '') {
            $timeParts = array_map(intval(...), explode(':', $defaultServiceTime));
            $hour = $timeParts[0] ?? 0;
            $minute = $timeParts[1] ?? 0;

            $serviceDate = $serviceDate->setTime($hour, $minute);
        }

        $this->merge([
            'service_date' => $serviceDate->setTimezone('UTC')->toDateTimeString(),
        ]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'service_type' => ['required', 'string', 'max:120'],
            'service_date' => ['required', 'date'],
        ];
    }

    private function churchSetting(): ?ChurchSetting
    {
        if ($this->cachedChurchSetting instanceof ChurchSetting) {
            return $this->cachedChurchSetting;
        }

        $church = $this->user()?->church;

        if (! $church) {
            return null;
        }

        $this->cachedChurchSetting = $church->resolveSetting();

        return $this->cachedChurchSetting;
    }

    private function normalizeServiceDate(string $value, string $timezone): ?string
    {
        $trimmedValue = trim($value);

        if ($trimmedValue === '') {
            return null;
        }

        try {
            return CarbonImmutable::parse($trimmedValue, $timezone)
                ->setTimezone('UTC')
                ->toDateTimeString();
        } catch (Throwable) {
            return null;
        }
    }
}

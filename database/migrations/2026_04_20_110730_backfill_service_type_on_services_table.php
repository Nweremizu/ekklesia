<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $templatesByChurch = DB::table('church_settings')
            ->select(['church_id', 'service_templates'])
            ->get()
            ->mapWithKeys(function (object $row): array {
                $templates = json_decode($row->service_templates ?? '[]', true);

                if (! is_array($templates)) {
                    return [$row->church_id => collect()];
                }

                $mappedTemplates = collect($templates)
                    ->filter(fn (mixed $template): bool => is_array($template))
                    ->reduce(function (Collection $carry, array $template): Collection {
                        $name = trim((string) ($template['name'] ?? ''));

                        if ($name === '') {
                            return $carry;
                        }

                        $serviceType = trim((string) ($template['service_type'] ?? $name));

                        return $carry->put(mb_strtolower($name), $serviceType === '' ? $name : $serviceType);
                    }, collect());

                return [$row->church_id => $mappedTemplates];
            });

        DB::table('services')
            ->select(['id', 'church_id', 'name'])
            ->orderBy('id')
            ->lazy()
            ->each(function (object $service) use ($templatesByChurch): void {
                $templateMap = $templatesByChurch->get($service->church_id, collect());
                $serviceName = trim((string) $service->name);
                $serviceType = $templateMap->get(mb_strtolower($serviceName), $serviceName);

                DB::table('services')
                    ->where('id', $service->id)
                    ->update(['service_type' => $serviceType]);
            });
    }

    public function down(): void
    {
        DB::table('services')->update(['service_type' => null]);
    }
};

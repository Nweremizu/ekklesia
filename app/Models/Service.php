<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Override;

#[Fillable([
    'church_id',
    'name',
    'service_type',
    'service_date',
    'created_by',
])]
class Service extends Model
{
    use HasFactory, HasUuids;

    #[Override]
    protected function casts(): array
    {
        return [
            'service_date' => 'datetime',
        ];
    }

    public function scopeOfType(Builder $query, ?string $serviceType): Builder
    {
        return $query->when(
            is_string($serviceType) && trim($serviceType) !== '',
            fn (Builder $builder) => $builder->where('service_type', trim((string) $serviceType)),
        );
    }

    #[Override]
    protected static function booted(): void
    {
        static::addGlobalScope('church', function (Builder $builder) {
            if (auth()->check() && auth()->user()->church_id) {
                $builder->where('services.church_id', auth()->user()->church_id);
            }
        });
    }

    public function church()
    {
        return $this->belongsTo(Church::class);
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class);
    }

    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}

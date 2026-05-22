<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Override;

#[Fillable([
    'church_id',
    'name',
    'preferred_salutation',
    'primary_phone',
    'primary_email',
    'address_line_one',
    'address_line_two',
    'city',
    'state',
    'country',
    'notes',
    'tags',
    'head_id',
    'is_archived',
    'archived_at',
    'archived_by',
])]
class Family extends Model
{
    use HasFactory, HasUuids;

    #[Override]
    protected function casts(): array
    {
        return [
            'tags' => 'array',
            'is_archived' => 'boolean',
            'archived_at' => 'datetime',
        ];
    }

    #[Override]
    protected static function booted(): void
    {
        static::addGlobalScope('church', function (Builder $builder) {
            if (auth()->check() && auth()->user()->church_id) {
                $builder->where('families.church_id', auth()->user()->church_id);
            }
        });
    }

    public function church(): BelongsTo
    {
        return $this->belongsTo(Church::class);
    }

    public function head(): BelongsTo
    {
        return $this->belongsTo(Member::class, 'head_id')->withoutGlobalScopes();
    }

    public function archivedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'archived_by');
    }

    public function members(): HasMany
    {
        return $this->hasMany(Member::class)->withoutGlobalScopes();
    }

    public function scopeSearch(Builder $query, string $term): Builder
    {
        return $query->where(function (Builder $builder) use ($term): void {
            $builder
                ->where('name', 'like', "%{$term}%")
                ->orWhere('preferred_salutation', 'like', "%{$term}%")
                ->orWhere('primary_phone', 'like', "%{$term}%")
                ->orWhere('primary_email', 'like', "%{$term}%")
                ->orWhere('address_line_one', 'like', "%{$term}%")
                ->orWhere('address_line_two', 'like', "%{$term}%")
                ->orWhere('city', 'like', "%{$term}%")
                ->orWhere('state', 'like', "%{$term}%")
                ->orWhere('country', 'like', "%{$term}%");
        });
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['search'] ?? null, fn (Builder $builder, string $value) => $builder->search($value))
            ->when($filters['state'] ?? null, fn (Builder $builder, string $value) => $builder->where('state', $value))
            ->when($filters['status'] ?? null, function (Builder $builder, string $value): void {
                match ($value) {
                    'archived' => $builder->where('is_archived', true),
                    'incomplete' => $builder->where(function (Builder $nested): void {
                        $nested
                            ->whereNull('head_id')
                            ->orWhere(function (Builder $contact): void {
                                $contact
                                    ->whereNull('primary_phone')
                                    ->whereNull('primary_email');
                            })
                            ->orWhereDoesntHave('members');
                    }),
                    default => $builder->where('is_archived', false),
                };
            })
            ->when($filters['size'] ?? null, function (Builder $builder, string $value): void {
                match ($value) {
                    '1' => $builder->has('members', '=', 1),
                    '2_4' => $builder->has('members', '>=', 2)->has('members', '<=', 4),
                    '5_plus' => $builder->has('members', '>=', 5),
                    default => null,
                };
            });
    }

    public function getMemberCountAttribute(): int
    {
        if ($this->relationLoaded('members')) {
            return $this->members->count();
        }

        if (array_key_exists('members_count', $this->attributes)) {
            return (int) $this->attributes['members_count'];
        }

        return $this->members()->count();
    }

    public function isIncomplete(): bool
    {
        return $this->head_id === null
            || ($this->primary_phone === null && $this->primary_email === null)
            || ! $this->hasMembers();
    }

    /**
     * @return list<string>
     */
    public function statusFlags(): array
    {
        $flags = [];

        if ($this->is_archived) {
            $flags[] = 'archived';
        }

        if ($this->head_id === null) {
            $flags[] = 'no_head_assigned';
        }

        if ($this->primary_phone === null && $this->primary_email === null) {
            $flags[] = 'missing_primary_contact';
        }

        if (! $this->hasMembers()) {
            $flags[] = 'no_members';
        }

        if ($this->isIncomplete()) {
            $flags[] = 'incomplete';
        }

        return array_values(array_unique($flags));
    }

    public function fullAddress(): ?string
    {
        $parts = array_filter([
            $this->address_line_one,
            $this->address_line_two,
            $this->city,
            $this->state,
            $this->country,
        ]);

        return $parts === [] ? null : implode(', ', $parts);
    }

    private function hasMembers(): bool
    {
        if ($this->relationLoaded('members')) {
            return $this->members->isNotEmpty();
        }

        if (array_key_exists('members_count', $this->attributes)) {
            return (int) $this->attributes['members_count'] > 0;
        }

        return $this->members()->exists();
    }
}

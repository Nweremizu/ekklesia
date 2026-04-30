<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\GroupType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Override;

#[Fillable([
    'church_id', 'name', 'type', 'description',
    'leader_id', 'parent_group_id', 'is_active',
    'meeting_day', 'meeting_time', 'meeting_location',
])]
class Group extends Model
{
    use HasFactory, HasUuids;

    #[Override]
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'meeting_time' => 'datetime:H:i',
            'type' => GroupType::class,
        ];
    }

    #[Override]
    protected static function booted(): void
    {
        static::addGlobalScope('church', function (Builder $builder) {
            if (auth()->check() && auth()->user()->church_id) {
                $builder->where('groups.church_id', auth()->user()->church_id);
            }
        });
    }

    // ── Relationships ────────────────────────────────────────────────────
    public function church()
    {
        return $this->belongsTo(Church::class);
    }

    public function leader()
    {
        return $this->belongsTo(Member::class, 'leader_id')->withoutGlobalScopes();
    }

    public function parent()
    {
        return $this->belongsTo(Group::class, 'parent_group_id')->withoutGlobalScopes();
    }

    public function children()
    {
        return $this->hasMany(Group::class, 'parent_group_id');
    }

    public function members()
    {
        return $this->belongsToMany(Member::class, 'group_member')
            ->withPivot(['role', 'joined_at', 'left_at'])
            ->withTimestamps()
            ->wherePivotNull('left_at');
    }

    public function allMembers()
    {
        return $this->belongsToMany(Member::class, 'group_member')
            ->withPivot(['role', 'joined_at', 'left_at'])
            ->withTimestamps();
    }

    // ── Query Scopes ─────────────────────────────────────────────────────
    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeSearch(Builder $query, string $term): Builder
    {
        return $query->where(function (Builder $q) use ($term) {
            $q->where('name', 'like', "%{$term}%")
                ->orWhere('description', 'like', "%{$term}%");
        });
    }

    /**
     * @param  array<string, mixed>  $filters
     */
    public function scopeFilter(Builder $query, array $filters): Builder
    {
        return $query
            ->when($filters['search'] ?? null, fn ($q, $v) => $q->search((string) $v))
            ->when($filters['type'] ?? null, fn ($q, $v) => $q->where('type', $v))
            ->when(array_key_exists('is_active', $filters) && $filters['is_active'] !== null,
                fn ($q) => $q->where('is_active', (bool) $filters['is_active'])
            )
            ->when($filters['parent_group_id'] ?? null, fn ($q, $v) => $q->where('parent_group_id', $v))
            ->when($filters['leader_id'] ?? null, fn ($q, $v) => $q->where('leader_id', $v));
    }
}

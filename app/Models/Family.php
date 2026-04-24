<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Family extends Model
{
    use HasUuids;

    protected $fillable = ['church_id', 'name', 'head_id'];

    protected static function booted(): void
    {
        static::addGlobalScope('church', function (Builder $builder) {
            if (auth()->check() && auth()->user()->church_id) {
                $builder->where('families.church_id', auth()->user()->church_id);
            }
        });
    }

    public function church()
    {
        return $this->belongsTo(Church::class);
    }

    public function head()
    {
        return $this->belongsTo(Member::class, 'head_id')->withoutGlobalScopes();
    }

    public function members()
    {
        return $this->hasMany(Member::class)->withoutGlobalScopes();
    }

    public function getMemberCountAttribute(): int
    {
        return $this->members()->count();
    }
}

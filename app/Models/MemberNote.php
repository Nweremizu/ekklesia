<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class MemberNote extends Model
{
    use HasUuids, SoftDeletes;

    protected $fillable = [
        'church_id', 'member_id', 'author_id',
        'type', 'content', 'is_private',
    ];

    protected function casts(): array
    {
        return ['is_private' => 'boolean'];
    }

    protected static function booted(): void
    {
        // Filter out private notes for non-admins/non-owners
        static::addGlobalScope('visible', function (Builder $builder) {
            $user = auth()->user();
            if (! $user) {
                return;
            }

            if (! $user->isChurchOwner() && ! $user->hasPermission('notes.view_private')) {
                $builder->where(function (Builder $q) use ($user) {
                    $q->where('is_private', false)
                        ->orWhere('author_id', $user->id);
                });
            }
        });
    }

    public function member()
    {
        return $this->belongsTo(Member::class);
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'author_id');
    }
}

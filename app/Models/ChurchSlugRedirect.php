<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Model;

class ChurchSlugRedirect extends Model
{
    use HasUuids;

    protected $fillable = [
        'church_id',
        'old_slug',
        'redirected_at',
    ];

    protected function casts(): array
    {
        return [
            'redirected_at' => 'datetime',
        ];
    }

    public function church(): BelongsTo
    {
        return $this->belongsTo(Church::class);
    }
}

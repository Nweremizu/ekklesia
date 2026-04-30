<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\AttendanceStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Override;

#[Fillable([
    'church_id',
    'service_id',
    'member_id',
    'status',
    'marked_by',
])]
#[Table(name: 'attendance')]
class Attendance extends Model
{
    use HasFactory, HasUuids;

    #[Override]
    protected function casts(): array
    {
        return [
            'status' => AttendanceStatus::class,
        ];
    }

    #[Override]
    protected static function booted(): void
    {
        static::addGlobalScope('church', function (Builder $builder) {
            if (auth()->check() && auth()->user()->church_id) {
                $builder->where('attendance.church_id', auth()->user()->church_id);
            }
        });
    }

    public function church(): BelongsTo
    {
        return $this->belongsTo(Church::class);
    }

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function markedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'marked_by');
    }
}

<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\UserStatus;
use App\Notifications\QueuedVerifyEmail;
use App\Permissions\Permission;
use Database\Factories\UserFactory;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Override;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, HasUuids, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'church_id',
        'role_id',
        'invited_by',
        'status',
    ];

    protected $hidden = ['password', 'remember_token'];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    #[Override]
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // ── Relationships ────────────────────────────────────────────
    public function church(): BelongsTo
    {
        return $this->belongsTo(Church::class);
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function invitedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }

    public function invitees(): HasMany
    {
        return $this->hasMany(User::class, 'invited_by');
    }

    public function sendEmailVerificationNotification(): void
    {
        $this->notify(new QueuedVerifyEmail);
    }

    // ── Status Helpers ───────────────────────────────────────────
    public function isActive(): bool
    {
        return $this->status === UserStatus::ACTIVE->value;
    }

    public function isPending(): bool
    {
        return $this->status === UserStatus::PENDING->value;
    }

    public function activate(): void
    {
        $this->update(['status' => UserStatus::ACTIVE->value]);
    }

    // ── Church / Role Helpers ────────────────────────────────────
    public function isOwnerOf(Church $church): bool
    {
        return $church->owner_id === $this->id;
    }

    public function hasStartedOnboarding(): bool
    {
        return $this->church_id !== null;
    }

    public function isChurchOwner(): bool
    {
        return $this->church && $this->church->owner_id === $this->id;
    }

    public function hasPermission(Permission|string $permission): bool
    {
        if ($this->isChurchOwner()) {
            return true;
        }

        return $this->role
            && $this->role->church_id === $this->church_id
            && $this->role->hasPermission($permission);
    }

    public function hasRole(string $roleName): bool
    {
        return $this->role
            && $this->role->church_id === $this->church_id
            && $this->role->name === $roleName;
    }
}

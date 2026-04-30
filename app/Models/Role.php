<?php

declare(strict_types=1);

namespace App\Models;

use App\Permissions\Permission;
use Database\Factories\RoleFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Override;

#[Fillable(['church_id', 'name', 'description', 'is_system', 'permissions'])]
class Role extends Model
{
    /** @use HasFactory<RoleFactory> */
    use HasFactory, HasUuids;

    #[Override]
    protected function casts(): array
    {
        return [
            'is_system' => 'boolean',
            'permissions' => 'array', // JSON column — add to migration if needed
        ];
    }

    public function church(): BelongsTo
    {
        return $this->belongsTo(Church::class);
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    /**
     * Check whether this role grants the given permission.
     *
     * Supports:
     *  - exact match: "members.view"
     *  - super wildcard: "*" grants everything
     *  - domain wildcard: "members.*" grants every members.* permission
     */
    public function hasPermission(Permission|string $permission): bool
    {
        $needle = $permission instanceof Permission ? $permission->value : $permission;
        $granted = $this->permissions ?? [];

        if (in_array(Permission::SUPER, $granted, true)) {
            return true;
        }

        if (in_array($needle, $granted, true)) {
            return true;
        }

        $domain = explode('.', $needle, 2)[0] ?? null;

        return $domain !== null && in_array($domain.'.*', $granted, true);
    }
}

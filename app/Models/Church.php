<?php

declare(strict_types=1);

namespace App\Models;

use App\Observers\ChurchObserver;
use Database\Factories\ChurchFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\ObservedBy;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Filesystem\FilesystemAdapter;
use Illuminate\Support\Facades\Storage;
use Override;

#[ObservedBy([ChurchObserver::class])]
#[Fillable([
    'owner_id',
    'name',
    'legal_name',
    'slug',
    'email',
    'phone',
    'country',
    'state',
    'city',
    'address',
    'postal_code',
    'latitude',
    'longitude',
    'logo_path',
    'favicon_path',
    'cover_image_path',
    'brand_primary_color',
    'brand_secondary_color',
    'timezone',
    'currency',
    'status',
])]
class Church extends Model
{
    /** @use HasFactory<ChurchFactory> */
    use HasFactory, HasUuids, SoftDeletes;

    #[Override]
    protected function casts(): array
    {
        return [
            'latitude' => 'decimal:7',
            'longitude' => 'decimal:7',
        ];
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function members(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function roles(): HasMany
    {
        return $this->hasMany(Role::class);
    }

    public function setting(): HasOne
    {
        return $this->hasOne(ChurchSetting::class);
    }

    public function resolveSetting(): ChurchSetting
    {
        $this->loadMissing('setting');

        if ($this->setting instanceof ChurchSetting) {
            return $this->setting;
        }

        $setting = $this->setting()->create([
            ...ChurchSetting::defaultServiceConfiguration(),
        ]);
        $this->setRelation('setting', $setting);

        return $setting;
    }

    public function emailTemplates(): HasMany
    {
        return $this->hasMany(ChurchEmailTemplate::class);
    }

    public function slugRedirects(): HasMany
    {
        return $this->hasMany(ChurchSlugRedirect::class);
    }

    protected function logoUrl(): Attribute
    {
        return Attribute::get(fn () => $this->assetUrl($this->logo_path));
    }

    protected function faviconUrl(): Attribute
    {
        return Attribute::get(fn () => $this->assetUrl($this->favicon_path));
    }

    protected function coverImageUrl(): Attribute
    {
        return Attribute::get(fn () => $this->assetUrl($this->cover_image_path));
    }

    private function assetUrl(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        /** @var FilesystemAdapter $disk */
        $disk = Storage::disk('public');

        return $disk->url($path);
    }
}

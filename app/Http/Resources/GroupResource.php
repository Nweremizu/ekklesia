<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Group;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Override;

/**
 * @mixin Group
 *
 * Shape must match the TS `GroupRow` interface in
 * resources/js/pages/app/groups/types.ts
 */
class GroupResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    #[Override]
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'type' => $this->type?->value,
            'description' => $this->description,
            'is_active' => (bool) $this->is_active,
            'leader_id' => $this->leader_id,
            'parent_group_id' => $this->parent_group_id,
            'meeting_day' => $this->meeting_day,
            'meeting_time' => $this->meeting_time?->format('H:i'),
            'meeting_location' => $this->meeting_location,
            'members_count' => $this->when(
                $this->members_count !== null,
                fn () => (int) $this->members_count,
            ),
            'leader' => $this->whenLoaded('leader', fn () => $this->leader ? [
                'id' => $this->leader->id,
                'display_name' => $this->leader->display_name,
            ] : null),
            'parent' => $this->whenLoaded('parent', fn () => $this->parent ? [
                'id' => $this->parent->id,
                'name' => $this->parent->name,
            ] : null),
            'created_at' => $this->created_at?->toDateTimeString(),
        ];
    }
}

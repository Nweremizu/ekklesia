<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\Member;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Override;

/**
 * @mixin Member
 *
 * Shape must match the TS `MemberRow` interface in
 * resources/js/pages/app/members/types.ts
 */
class MemberResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    #[Override]
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'member_number' => $this->member_number,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'middle_name' => $this->middle_name,
            'display_name' => $this->display_name,
            'full_name' => $this->full_name,
            'gender' => $this->gender,
            'email' => $this->email,
            'phone' => $this->phone,
            'city' => $this->city,
            'state' => $this->state,
            'membership_status' => $this->membership_status?->value,
            'membership_type' => $this->membership_type?->value,
            'joined_at' => $this->joined_at?->toDateString(),
            'profile_photo_url' => $this->profile_photo_url,
            'age' => $this->age,
            'family_id' => $this->family_id,
        ];
    }
}

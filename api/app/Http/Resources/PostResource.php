<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'caption' => $this->caption,
            'length_cm' => $this->length_cm !== null ? (float) $this->length_cm : null,
            'weight_g' => $this->weight_g,
            'species_name' => $this->species_name,
            'catch_location' => $this->catch_location,
            'caught_at' => $this->caught_at?->toDateString(),
            'created_at' => $this->created_at?->toIso8601String(),
            'author' => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'username' => $this->user->username,
                'avatar_url' => $this->user->avatar_url,
            ],
            'fish' => $this->whenLoaded('fish', fn () => $this->fish ? [
                'id' => $this->fish->id,
                'name' => $this->fish->name,
            ] : null),
            'images' => $this->images->map(
                fn ($img) => config('app.url') . '/storage/' . $img->path
            ),
            'likes_count' => (int) ($this->likes_count ?? 0),
            'liked_by_me' => (bool) ($this->liked_by_me ?? false),
            'comments_count' => $this->relationLoaded('comments')
                ? $this->comments->count()
                : (int) ($this->comments_count ?? 0),
            'comments' => CommentResource::collection($this->whenLoaded('comments')),
            'is_owner' => $request->user()?->id === $this->user_id,
        ];
    }
}

<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ForumThreadResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'body' => $this->body,
            'category' => $this->category,
            'status' => $this->status,
            'views' => $this->views,
            'created_at' => $this->created_at?->toIso8601String(),
            'author' => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ],
            'images' => $this->images->map(
                fn ($img) => config('app.url') . '/storage/' . $img->path
            ),
            'replies_count' => $this->whenCounted('replies'),
            // Balasan hanya disertakan saat detail (relasi dimuat)
            'replies' => ForumReplyResource::collection($this->whenLoaded('replies')),
            'is_owner' => $request->user()?->id === $this->user_id,
        ];
    }
}

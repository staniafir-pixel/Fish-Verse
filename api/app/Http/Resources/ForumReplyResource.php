<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ForumReplyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'body' => $this->body,
            'is_best_answer' => (bool) $this->is_best_answer,
            'created_at' => $this->created_at?->toIso8601String(),
            'author' => [
                'id' => $this->user->id,
                'name' => $this->user->name,
            ],
            'images' => $this->images->map(
                fn ($img) => config('app.url') . '/storage/' . $img->path
            ),
            'is_owner' => $request->user()?->id === $this->user_id,
        ];
    }
}

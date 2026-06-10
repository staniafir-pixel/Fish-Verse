<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ListingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'price' => (float) $this->price,
            'stock' => $this->stock,
            'location' => $this->location,
            'status' => $this->status,
            'created_at' => $this->created_at?->toIso8601String(),

            'seller' => [
                'id' => $this->seller->id,
                'name' => $this->seller->name,
            ],

            'species' => $this->whenLoaded('species', fn () => $this->species ? [
                'id' => $this->species->id,
                'name' => $this->species->name,
            ] : null),

            'images' => $this->images->map(
                fn ($img) => config('app.url') . '/storage/' . $img->path
            ),

            // Penanda apakah listing ini milik user yang sedang login
            'is_owner' => $request->user()?->id === $this->user_id,
        ];
    }
}

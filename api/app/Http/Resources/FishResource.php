<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FishResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'sex' => $this->sex,
            'birth_date' => $this->birth_date?->toDateString(),
            'length_cm' => $this->length_cm !== null ? (float) $this->length_cm : null,
            'weight_g' => $this->weight_g,
            'notes' => $this->notes,
            'image_url' => $this->image_path ? config('app.url') . '/storage/' . $this->image_path : null,
            'species' => $this->whenLoaded('species', fn () => $this->species ? [
                'id' => $this->species->id,
                'name' => $this->species->name,
            ] : null),
            'father' => $this->whenLoaded('father', fn () => $this->father ? [
                'id' => $this->father->id,
                'name' => $this->father->name,
            ] : null),
            'mother' => $this->whenLoaded('mother', fn () => $this->mother ? [
                'id' => $this->mother->id,
                'name' => $this->mother->name,
            ] : null),
            'children_count' => ($this->children_as_father_count ?? 0) + ($this->children_as_mother_count ?? 0),
        ];
    }
}

<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BreedingRecordResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'spawn_date' => $this->spawn_date?->toDateString(),
            'offspring_count' => $this->offspring_count,
            'notes' => $this->notes,
            'father' => $this->whenLoaded('father', fn () => $this->father ? [
                'id' => $this->father->id,
                'name' => $this->father->name,
            ] : null),
            'mother' => $this->whenLoaded('mother', fn () => $this->mother ? [
                'id' => $this->mother->id,
                'name' => $this->mother->name,
            ] : null),
        ];
    }
}

<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FishSpeciesResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'latin_name' => $this->latin_name,
            'slug' => $this->slug,
            'category' => $this->category,
            'rarity' => $this->rarity,
            'description' => $this->description,
            'habitat' => $this->habitat,
            'diet' => $this->diet,
            'max_size_cm' => $this->max_size_cm,
            'care_level' => $this->care_level,
            'water_ph_min' => $this->water_ph_min,
            'water_ph_max' => $this->water_ph_max,
            'temperament' => $this->temperament,
            'image_path' => $this->image_path,
        ];
    }
}

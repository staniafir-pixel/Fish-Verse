<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class FishSpecies extends Model
{
    protected $table = 'fish_species';

    protected $fillable = [
        'name', 'latin_name', 'slug', 'category', 'rarity', 'description',
        'habitat', 'diet', 'max_size_cm', 'care_level',
        'water_ph_min', 'water_ph_max', 'temperament', 'image_path',
    ];

    public function fishes(): HasMany { return $this->hasMany(Fish::class); }
    public function listings(): HasMany { return $this->hasMany(Listing::class); }
}

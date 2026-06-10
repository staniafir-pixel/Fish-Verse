<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Listing extends Model
{
    protected $fillable = [
        'user_id', 'fish_species_id', 'title', 'description',
        'price', 'stock', 'location', 'status',
    ];

    protected $casts = ['price' => 'decimal:2'];

    public function seller(): BelongsTo { return $this->belongsTo(User::class, 'user_id'); }
    public function species(): BelongsTo { return $this->belongsTo(FishSpecies::class, 'fish_species_id'); }
    public function orders(): HasMany { return $this->hasMany(Order::class); }
    public function images(): MorphMany { return $this->morphMany(Image::class, 'imageable'); }
}

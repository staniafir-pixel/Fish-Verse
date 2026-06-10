<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Fish extends Model
{
    protected $table = 'fishes';

    protected $fillable = [
        'user_id', 'fish_species_id', 'name', 'sex', 'birth_date',
        'father_id', 'mother_id', 'length_cm', 'weight_g',
        'verified_at', 'verified_by', 'notes', 'image_path',
    ];

    protected $casts = [
        'birth_date' => 'date',
        'verified_at' => 'datetime',
    ];

    // ---- Relasi dasar ----
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function species(): BelongsTo { return $this->belongsTo(FishSpecies::class, 'fish_species_id'); }
    public function images(): MorphMany { return $this->morphMany(Image::class, 'imageable'); }

    // ---- Silsilah (self-reference) ----
    public function father(): BelongsTo { return $this->belongsTo(Fish::class, 'father_id'); }
    public function mother(): BelongsTo { return $this->belongsTo(Fish::class, 'mother_id'); }
    public function childrenAsFather(): HasMany { return $this->hasMany(Fish::class, 'father_id'); }
    public function childrenAsMother(): HasMany { return $this->hasMany(Fish::class, 'mother_id'); }

    public function isVerified(): bool { return ! is_null($this->verified_at); }
}

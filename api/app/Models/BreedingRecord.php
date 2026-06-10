<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BreedingRecord extends Model
{
    protected $fillable = [
        'user_id', 'father_id', 'mother_id', 'spawn_date', 'offspring_count', 'notes',
    ];

    protected $casts = ['spawn_date' => 'date'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function father(): BelongsTo { return $this->belongsTo(Fish::class, 'father_id'); }
    public function mother(): BelongsTo { return $this->belongsTo(Fish::class, 'mother_id'); }
}

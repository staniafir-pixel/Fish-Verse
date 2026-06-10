<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Trophy extends Model
{
    protected $table = 'trophies';

    protected $fillable = [
        'user_id', 'fish_id', 'caption', 'record_type', 'display_order', 'is_public',
    ];

    protected $casts = ['is_public' => 'boolean'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function fish(): BelongsTo { return $this->belongsTo(Fish::class); }
}

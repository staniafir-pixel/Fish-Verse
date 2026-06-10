<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CareSchedule extends Model
{
    protected $fillable = [
        'user_id', 'aquarium_id', 'title', 'care_type', 'frequency',
        'interval_days', 'next_due_at', 'last_done_at', 'is_active', 'notes',
    ];

    protected $casts = [
        'next_due_at' => 'datetime',
        'last_done_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function aquarium(): BelongsTo { return $this->belongsTo(Aquarium::class); }
    public function logs(): HasMany { return $this->hasMany(CareLog::class); }
}

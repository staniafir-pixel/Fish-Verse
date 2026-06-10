<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Aquarium extends Model
{
    protected $fillable = ['user_id', 'name', 'volume_liters', 'type', 'notes'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function careSchedules(): HasMany { return $this->hasMany(CareSchedule::class); }
}

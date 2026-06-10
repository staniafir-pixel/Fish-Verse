<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareLog extends Model
{
    protected $fillable = ['care_schedule_id', 'done_at', 'notes'];

    protected $casts = ['done_at' => 'datetime'];

    public function schedule(): BelongsTo { return $this->belongsTo(CareSchedule::class, 'care_schedule_id'); }
}

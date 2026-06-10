<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Detection extends Model
{
    protected $fillable = [
        'user_id', 'image_path', 'result_name', 'result_latin',
        'confidence', 'facts', 'raw_response',
    ];

    protected $casts = [
        'facts' => 'array',
        'raw_response' => 'array',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}

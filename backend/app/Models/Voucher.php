<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Voucher extends Model
{
    protected $fillable = [
        'code', 'user_id', 'discount_percent', 'discount_amount', 'valid_until', 'used_at',
    ];

    protected $casts = [
        'valid_until' => 'date',
        'used_at' => 'datetime',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}

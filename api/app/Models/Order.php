<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Order extends Model
{
    protected $fillable = [
        'buyer_id', 'listing_id', 'quantity', 'total_price', 'status',
    ];

    protected $casts = ['total_price' => 'decimal:2'];

    public function buyer(): BelongsTo { return $this->belongsTo(User::class, 'buyer_id'); }
    public function listing(): BelongsTo { return $this->belongsTo(Listing::class); }
}

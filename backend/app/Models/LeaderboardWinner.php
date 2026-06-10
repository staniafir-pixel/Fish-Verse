<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LeaderboardWinner extends Model
{
    protected $fillable = ['period', 'category', 'fish_id', 'user_id', 'voucher_id'];

    public function fish(): BelongsTo { return $this->belongsTo(Fish::class); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function voucher(): BelongsTo { return $this->belongsTo(Voucher::class); }
}

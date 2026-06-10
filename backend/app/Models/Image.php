<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\MorphTo;

class Image extends Model
{
    protected $fillable = ['path', 'sort_order'];

    // Pemilik gambar (listing / forum_thread / forum_reply / post / fish)
    public function imageable(): MorphTo { return $this->morphTo(); }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class Post extends Model
{
    protected $fillable = ['user_id', 'fish_id', 'caption'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function fish(): BelongsTo { return $this->belongsTo(Fish::class); }
    public function comments(): HasMany { return $this->hasMany(Comment::class); }
    public function likes(): HasMany { return $this->hasMany(PostLike::class); }
    public function images(): MorphMany { return $this->morphMany(Image::class, 'imageable'); }
}

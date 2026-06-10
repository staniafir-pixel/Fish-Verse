<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class ForumThread extends Model
{
    protected $fillable = ['user_id', 'title', 'body', 'category', 'status', 'views'];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function replies(): HasMany { return $this->hasMany(ForumReply::class); }
    public function images(): MorphMany { return $this->morphMany(Image::class, 'imageable'); }
}

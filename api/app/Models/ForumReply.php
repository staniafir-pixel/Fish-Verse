<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class ForumReply extends Model
{
    protected $fillable = ['forum_thread_id', 'user_id', 'parent_id', 'body', 'is_best_answer'];

    protected $casts = ['is_best_answer' => 'boolean'];

    public function thread(): BelongsTo { return $this->belongsTo(ForumThread::class, 'forum_thread_id'); }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
    public function parent(): BelongsTo { return $this->belongsTo(ForumReply::class, 'parent_id'); }
    public function children(): HasMany { return $this->hasMany(ForumReply::class, 'parent_id'); }
    public function images(): MorphMany { return $this->morphMany(Image::class, 'imageable'); }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name', 'username', 'email', 'password', 'avatar_path', 'bio', 'country',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $appends = ['avatar_url'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // URL avatar lengkap (atau null kalau belum upload)
    public function getAvatarUrlAttribute(): ?string
    {
        return $this->avatar_path
            ? config('app.url') . '/storage/' . $this->avatar_path
            : null;
    }

    // ---- Relasi ----
    public function fishes(): HasMany { return $this->hasMany(Fish::class); }
    public function breedingRecords(): HasMany { return $this->hasMany(BreedingRecord::class); }
    public function aquariums(): HasMany { return $this->hasMany(Aquarium::class); }
    public function listings(): HasMany { return $this->hasMany(Listing::class); }
    public function orders(): HasMany { return $this->hasMany(Order::class, 'buyer_id'); }
    public function detections(): HasMany { return $this->hasMany(Detection::class); }
    public function careSchedules(): HasMany { return $this->hasMany(CareSchedule::class); }
    public function threads(): HasMany { return $this->hasMany(ForumThread::class); }
    public function replies(): HasMany { return $this->hasMany(ForumReply::class); }
    public function posts(): HasMany { return $this->hasMany(Post::class); }
    public function comments(): HasMany { return $this->hasMany(Comment::class); }
    public function vouchers(): HasMany { return $this->hasMany(Voucher::class); }
    public function trophies(): HasMany { return $this->hasMany(Trophy::class); }

    public function following(): HasMany { return $this->hasMany(Follow::class, 'follower_id'); }
    public function followers(): HasMany { return $this->hasMany(Follow::class, 'following_id'); }
}

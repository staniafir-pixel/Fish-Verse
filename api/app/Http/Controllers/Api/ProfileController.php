<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    // GET /api/profile/{user}  (publik)
    public function show(Request $request, User $user)
    {
        return response()->json(['data' => $this->profileData($request, $user)]);
    }

    // GET /api/profile/{user}/followers  — daftar yang mengikuti user ini
    public function followers(User $user)
    {
        $users = $user->followers()->with('follower')->latest()->get()
            ->map(fn ($f) => $this->miniUser($f->follower))
            ->filter()->values();

        return response()->json(['data' => $users]);
    }

    // GET /api/profile/{user}/following  — daftar yang diikuti user ini
    public function following(User $user)
    {
        $users = $user->following()->with('following')->latest()->get()
            ->map(fn ($f) => $this->miniUser($f->following))
            ->filter()->values();

        return response()->json(['data' => $users]);
    }

    private function miniUser(?User $u): ?array
    {
        return $u ? [
            'id' => $u->id,
            'name' => $u->name,
            'username' => $u->username,
            'avatar_url' => $u->avatar_url,
        ] : null;
    }

    // POST /api/profile  (login) — update profil sendiri + avatar
    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'username' => ['required', 'string', 'max:50', 'alpha_dash', Rule::unique('users', 'username')->ignore($user->id)],
            'bio' => 'nullable|string|max:500',
            'country' => 'nullable|string|max:100',
            'avatar' => 'nullable|image|max:8192',
        ]);

        $user->fill([
            'name' => $data['name'],
            'username' => $data['username'] ?? null,
            'bio' => $data['bio'] ?? null,
            'country' => $data['country'] ?? null,
        ]);

        if ($request->hasFile('avatar')) {
            if ($user->avatar_path) {
                Storage::disk('public')->delete($user->avatar_path);
            }
            $user->avatar_path = $request->file('avatar')->store('avatars', 'public');
        }

        $user->save();

        return response()->json(['data' => $this->profileData($request, $user->fresh())]);
    }

    private function profileData(Request $request, User $user): array
    {
        $me = $request->user();

        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'bio' => $user->bio,
            'country' => $user->country,
            'avatar_url' => $user->avatar_url,
            'posts_count' => $user->posts()->count(),
            'followers_count' => $user->followers()->count(),
            'following_count' => $user->following()->count(),
            'is_me' => $me?->id === $user->id,
            'is_following' => $me
                ? $user->followers()->where('follower_id', $me->id)->exists()
                : false,
        ];
    }
}

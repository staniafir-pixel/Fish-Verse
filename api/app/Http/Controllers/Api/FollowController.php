<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class FollowController extends Controller
{
    // POST /api/users/{user}/follow  (login) — toggle follow
    public function toggle(Request $request, User $user)
    {
        $me = $request->user();
        abort_if($user->id === $me->id, 422, 'Tidak bisa follow diri sendiri.');

        $existing = $user->followers()->where('follower_id', $me->id)->first();

        if ($existing) {
            $existing->delete();
            $following = false;
        } else {
            $user->followers()->create(['follower_id' => $me->id]);
            $following = true;
        }

        return response()->json([
            'following' => $following,
            'followers_count' => $user->followers()->count(),
        ]);
    }
}

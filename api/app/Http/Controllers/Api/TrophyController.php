<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Models\User;
use Illuminate\Http\Request;

class TrophyController extends Controller
{
    // GET /api/trophy-room?user_id=..   (publik; default user yang login)
    public function index(Request $request)
    {
        $userId = $request->input('user_id', $request->user()?->id);

        if (! $userId) {
            return response()->json(['message' => 'Tidak ada user.'], 422);
        }

        $user = User::findOrFail($userId);

        // Semua tangkapan user yang punya data berat ATAU panjang
        $catches = Post::with(['user', 'images'])
            ->where('user_id', $user->id)
            ->where(fn ($q) => $q->whereNotNull('weight_g')->orWhereNotNull('length_cm'))
            ->get();

        $heaviest = $catches->whereNotNull('weight_g')->sortByDesc('weight_g')->first();
        $longest = $catches->whereNotNull('length_cm')->sortByDesc('length_cm')->first();

        return response()->json([
            'data' => [
                'user' => ['id' => $user->id, 'name' => $user->name],
                'records' => [
                    'heaviest' => $heaviest ? (new PostResource($heaviest))->resolve($request) : null,
                    'longest' => $longest ? (new PostResource($longest))->resolve($request) : null,
                ],
                'catches' => PostResource::collection(
                    $catches->sortByDesc('created_at')->values()
                )->resolve($request),
                'total' => $catches->count(),
            ],
        ]);
    }
}

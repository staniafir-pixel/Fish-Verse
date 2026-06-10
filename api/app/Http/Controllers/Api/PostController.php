<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\HandlesImageUploads;
use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\Request;

class PostController extends Controller
{
    use HandlesImageUploads;

    // GET /api/posts  (publik) — feed
    public function index(Request $request)
    {
        $uid = $request->user()?->id;

        $posts = Post::with(['user', 'images', 'comments.user'])
            ->withCount('likes')
            ->when($request->filled('user_id'), fn ($q) => $q->where('user_id', $request->input('user_id')))
            ->when($uid, fn ($q) => $q->withExists([
                'likes as liked_by_me' => fn ($q2) => $q2->where('user_id', $uid),
            ]))
            ->latest()
            ->get();

        return PostResource::collection($posts);
    }

    // GET /api/posts/{post}  (publik)
    public function show(Request $request, Post $post)
    {
        $uid = $request->user()?->id;
        $post->load(['user', 'images', 'comments.user'])->loadCount('likes');
        if ($uid) {
            $post->liked_by_me = $post->likes()->where('user_id', $uid)->exists();
        }

        return new PostResource($post);
    }

    // POST /api/posts  (login)
    public function store(Request $request)
    {
        $data = $request->validate([
            'caption' => 'nullable|string|max:2000',
            'fish_id' => 'nullable|exists:fishes,id',
            'length_cm' => 'nullable|numeric|min:0|max:9999',
            'weight_g' => 'nullable|integer|min:0',
            'species_name' => 'nullable|string|max:255',
            'catch_location' => 'nullable|string|max:255',
            'caught_at' => 'nullable|date',
            'images' => 'nullable|array|max:5',
            'images.*' => 'image|max:4096',
        ]);

        $post = $request->user()->posts()->create([
            'caption' => $data['caption'] ?? null,
            'fish_id' => $data['fish_id'] ?? null,
            'length_cm' => $data['length_cm'] ?? null,
            'weight_g' => $data['weight_g'] ?? null,
            'species_name' => $data['species_name'] ?? null,
            'catch_location' => $data['catch_location'] ?? null,
            'caught_at' => $data['caught_at'] ?? null,
        ]);

        $this->saveImages($request, $post, 'posts');
        $post->load(['user', 'images', 'comments.user'])->loadCount('likes');

        return new PostResource($post);
    }

    // DELETE /api/posts/{post}  (login, pemilik)
    public function destroy(Request $request, Post $post)
    {
        abort_unless($post->user_id === $request->user()->id, 403, 'Bukan postingan kamu.');

        $this->deleteImages($post);
        $post->delete();   // likes & comments ikut terhapus (FK cascade)

        return response()->json(['message' => 'Postingan dihapus.']);
    }

    // POST /api/posts/{post}/like  (login) — toggle like
    public function toggleLike(Request $request, Post $post)
    {
        $existing = $post->likes()->where('user_id', $request->user()->id)->first();

        if ($existing) {
            $existing->delete();
            $liked = false;
        } else {
            $post->likes()->create(['user_id' => $request->user()->id]);
            $liked = true;
        }

        return response()->json([
            'liked' => $liked,
            'likes_count' => $post->likes()->count(),
        ]);
    }
}

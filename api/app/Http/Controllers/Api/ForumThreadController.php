<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\HandlesImageUploads;
use App\Http\Controllers\Controller;
use App\Http\Resources\ForumThreadResource;
use App\Models\ForumThread;
use Illuminate\Http\Request;

class ForumThreadController extends Controller
{
    use HandlesImageUploads;

    // GET /api/forum-threads  (publik)
    public function index(Request $request)
    {
        $query = ForumThread::with(['user', 'images'])
            ->withCount('replies')
            ->latest();

        if ($request->filled('q')) {
            $query->where('title', 'like', '%' . $request->q . '%');
        }

        return ForumThreadResource::collection($query->get());
    }

    // GET /api/forum-threads/{forumThread}  (publik)
    public function show(ForumThread $forumThread)
    {
        $forumThread->increment('views');
        $forumThread->load([
            'user',
            'images',
            'replies' => fn ($q) => $q->with(['user', 'images'])->oldest(),
        ]);

        return new ForumThreadResource($forumThread);
    }

    // POST /api/forum-threads  (login)
    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'required|string',
            'category' => 'nullable|string|max:100',
            'images' => 'nullable|array|max:5',
            'images.*' => 'image|max:4096',
        ]);

        $thread = $request->user()->threads()->create([
            'title' => $data['title'],
            'body' => $data['body'],
            'category' => $data['category'] ?? null,
            'status' => 'open',
        ]);

        $this->saveImages($request, $thread, 'forum');
        $thread->load(['user', 'images'])->loadCount('replies');

        return new ForumThreadResource($thread);
    }

    // DELETE /api/forum-threads/{forumThread}  (login, pemilik)
    public function destroy(Request $request, ForumThread $forumThread)
    {
        abort_unless($forumThread->user_id === $request->user()->id, 403, 'Bukan thread kamu.');

        $this->deleteImages($forumThread);
        $forumThread->delete();   // replies ikut terhapus (FK cascade)

        return response()->json(['message' => 'Thread dihapus.']);
    }
}

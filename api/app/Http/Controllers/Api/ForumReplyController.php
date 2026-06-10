<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Concerns\HandlesImageUploads;
use App\Http\Controllers\Controller;
use App\Http\Resources\ForumReplyResource;
use App\Models\ForumThread;
use Illuminate\Http\Request;

class ForumReplyController extends Controller
{
    use HandlesImageUploads;

    // POST /api/forum-threads/{forumThread}/replies  (login)
    public function store(Request $request, ForumThread $forumThread)
    {
        $data = $request->validate([
            'body' => 'required|string',
            'parent_id' => 'nullable|exists:forum_replies,id',
            'images' => 'nullable|array|max:3',
            'images.*' => 'image|max:4096',
        ]);

        $reply = $forumThread->replies()->create([
            'user_id' => $request->user()->id,
            'parent_id' => $data['parent_id'] ?? null,
            'body' => $data['body'],
        ]);

        $this->saveImages($request, $reply, 'forum');
        $reply->load(['user', 'images']);

        return new ForumReplyResource($reply);
    }
}

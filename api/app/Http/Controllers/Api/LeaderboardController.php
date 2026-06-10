<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class LeaderboardController extends Controller
{
    // GET /api/leaderboard?category=weight|length&period=YYYY-MM
    public function index(Request $request)
    {
        $category = $request->input('category') === 'length' ? 'length' : 'weight';
        $column = $category === 'length' ? 'length_cm' : 'weight_g';

        // Tentukan bulan (default bulan ini)
        try {
            $start = Carbon::createFromFormat('Y-m', (string) $request->input('period'))->startOfMonth();
        } catch (\Exception $e) {
            $start = now()->startOfMonth();
        }
        $end = (clone $start)->endOfMonth();

        // Ranking berdasarkan tanggal tangkap (fallback ke tanggal posting)
        $posts = Post::with(['user', 'images'])
            ->whereNotNull($column)
            ->where($column, '>', 0)
            ->whereRaw('COALESCE(caught_at, DATE(created_at)) BETWEEN ? AND ?', [
                $start->toDateString(),
                $end->toDateString(),
            ])
            ->orderByDesc($column)
            ->limit(20)
            ->get();

        return PostResource::collection($posts)->additional([
            'meta' => [
                'category' => $category,
                'period' => $start->format('Y-m'),
            ],
        ]);
    }
}

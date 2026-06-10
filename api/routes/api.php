<?php

use App\Http\Controllers\Api\BreedingRecordController;
use App\Http\Controllers\Api\CareScheduleController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\DetectionController;
use App\Http\Controllers\Api\FishController;
use App\Http\Controllers\Api\FishSpeciesController;
use App\Http\Controllers\Api\FollowController;
use App\Http\Controllers\Api\ForumReplyController;
use App\Http\Controllers\Api\ForumThreadController;
use App\Http\Controllers\Api\LeaderboardController;
use App\Http\Controllers\Api\ListingController;
use App\Http\Controllers\Api\PostController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\TrophyController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes Aquavi
|--------------------------------------------------------------------------
| Dipakai bersama oleh website (React) & aplikasi (Flutter).
| Auth memakai Sanctum: web via cookie SPA, mobile via token.
*/

// ---- Publik (tanpa login) ----
Route::get('/fish-species', [FishSpeciesController::class, 'index']);
Route::get('/fish-species/{slug}', [FishSpeciesController::class, 'show']);

Route::get('/listings', [ListingController::class, 'index']);
Route::get('/listings/{listing}', [ListingController::class, 'show']);

Route::get('/forum-threads', [ForumThreadController::class, 'index']);
Route::get('/forum-threads/{forumThread}', [ForumThreadController::class, 'show']);

Route::get('/posts', [PostController::class, 'index']);
Route::get('/posts/{post}', [PostController::class, 'show']);

Route::get('/leaderboard', [LeaderboardController::class, 'index']);
Route::get('/trophy-room', [TrophyController::class, 'index']);

Route::post('/detect', [DetectionController::class, 'store']);   // deteksi ikan (Gemini/mock)

Route::get('/users', [UserController::class, 'index']);          // cari user
Route::get('/profile/{user}', [ProfileController::class, 'show']); // profil publik
Route::get('/profile/{user}/followers', [ProfileController::class, 'followers']);
Route::get('/profile/{user}/following', [ProfileController::class, 'following']);

// ---- Butuh login (Sanctum) ----
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Jual beli
    Route::post('/listings', [ListingController::class, 'store']);
    Route::delete('/listings/{listing}', [ListingController::class, 'destroy']);

    // Forum
    Route::post('/forum-threads', [ForumThreadController::class, 'store']);
    Route::delete('/forum-threads/{forumThread}', [ForumThreadController::class, 'destroy']);
    Route::post('/forum-threads/{forumThread}/replies', [ForumReplyController::class, 'store']);

    // Sosmed
    Route::post('/posts', [PostController::class, 'store']);
    Route::delete('/posts/{post}', [PostController::class, 'destroy']);
    Route::post('/posts/{post}/like', [PostController::class, 'toggleLike']);
    Route::post('/posts/{post}/comments', [CommentController::class, 'store']);

    // Profil & follow
    Route::post('/profile', [ProfileController::class, 'update']);
    Route::post('/users/{user}/follow', [FollowController::class, 'toggle']);

    // Perawatan & pengingat
    Route::get('/care-schedules', [CareScheduleController::class, 'index']);
    Route::post('/care-schedules', [CareScheduleController::class, 'store']);
    Route::put('/care-schedules/{careSchedule}', [CareScheduleController::class, 'update']);
    Route::delete('/care-schedules/{careSchedule}', [CareScheduleController::class, 'destroy']);
    Route::post('/care-schedules/{careSchedule}/done', [CareScheduleController::class, 'markDone']);

    // Breeding — ikan & silsilah
    Route::get('/fishes', [FishController::class, 'index']);
    Route::post('/fishes', [FishController::class, 'store']);
    Route::get('/fishes/{fish}', [FishController::class, 'show']);
    Route::put('/fishes/{fish}', [FishController::class, 'update']);
    Route::delete('/fishes/{fish}', [FishController::class, 'destroy']);

    Route::get('/breeding-records', [BreedingRecordController::class, 'index']);
    Route::post('/breeding-records', [BreedingRecordController::class, 'store']);
    Route::delete('/breeding-records/{breedingRecord}', [BreedingRecordController::class, 'destroy']);
});

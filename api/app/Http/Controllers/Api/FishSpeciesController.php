<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\FishSpeciesResource;
use App\Models\FishSpecies;
use Illuminate\Http\Request;

class FishSpeciesController extends Controller
{
    // GET /api/fish-species?category=hias&q=koi
    public function index(Request $request)
    {
        $query = FishSpecies::query();

        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        if ($request->filled('q')) {
            $term = '%' . $request->q . '%';
            $query->where(function ($q) use ($term) {
                $q->where('name', 'like', $term)
                  ->orWhere('latin_name', 'like', $term);
            });
        }

        return FishSpeciesResource::collection(
            $query->orderBy('name')->get()
        );
    }

    // GET /api/fish-species/{slug}
    public function show(string $slug)
    {
        $species = FishSpecies::where('slug', $slug)->firstOrFail();

        return new FishSpeciesResource($species);
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ListingResource;
use App\Models\Listing;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class ListingController extends Controller
{
    // GET /api/listings  (publik)
    public function index(Request $request)
    {
        $query = Listing::with(['seller', 'species', 'images'])
            ->where('status', 'active')
            ->latest();

        if ($request->filled('q')) {
            $query->where('title', 'like', '%' . $request->q . '%');
        }

        return ListingResource::collection($query->get());
    }

    // GET /api/listings/{listing}  (publik)
    public function show(Listing $listing)
    {
        $listing->load(['seller', 'species', 'images']);

        return new ListingResource($listing);
    }

    // POST /api/listings  (login)
    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:1',
            'location' => 'nullable|string|max:255',
            'fish_species_id' => 'nullable|exists:fish_species,id',
            'images' => 'nullable|array|max:5',
            'images.*' => 'image|max:4096',   // maks 4MB per file
        ]);

        $listing = $request->user()->listings()->create([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'price' => $data['price'],
            'stock' => $data['stock'],
            'location' => $data['location'] ?? null,
            'fish_species_id' => $data['fish_species_id'] ?? null,
            'status' => 'active',
        ]);

        $this->saveImages($request, $listing);

        $listing->load(['seller', 'species', 'images']);

        return new ListingResource($listing);
    }

    // DELETE /api/listings/{listing}  (login, hanya pemilik)
    public function destroy(Request $request, Listing $listing)
    {
        abort_unless($listing->user_id === $request->user()->id, 403, 'Bukan listing kamu.');

        foreach ($listing->images as $img) {
            Storage::disk('public')->delete($img->path);
            $img->delete();
        }
        $listing->delete();

        return response()->json(['message' => 'Listing dihapus.']);
    }

    // Simpan file gambar -> tabel images (polymorphic)
    private function saveImages(Request $request, Listing $listing): void
    {
        if (! $request->hasFile('images')) {
            return;
        }

        foreach ($request->file('images') as $i => $file) {
            $path = $file->store('listings', 'public');
            $listing->images()->create(['path' => $path, 'sort_order' => $i]);
        }
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\FishResource;
use App\Models\Fish;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class FishController extends Controller
{
    // GET /api/fishes  (ikan milik user)
    public function index(Request $request)
    {
        $fishes = $request->user()->fishes()
            ->with(['species', 'father', 'mother'])
            ->withCount(['childrenAsFather', 'childrenAsMother'])
            ->latest()
            ->get();

        return FishResource::collection($fishes);
    }

    // GET /api/fishes/{fish}  — detail + induk + anak (silsilah)
    public function show(Request $request, Fish $fish)
    {
        $this->authorizeOwner($request, $fish);

        $fish->load(['species', 'father', 'mother'])
            ->loadCount(['childrenAsFather', 'childrenAsMother']);

        $children = Fish::where('father_id', $fish->id)
            ->orWhere('mother_id', $fish->id)
            ->with('species')
            ->withCount(['childrenAsFather', 'childrenAsMother'])
            ->get();

        return response()->json([
            'data' => [
                'fish' => (new FishResource($fish))->resolve($request),
                'children' => FishResource::collection($children)->resolve($request),
            ],
        ]);
    }

    // POST /api/fishes
    public function store(Request $request)
    {
        $data = $this->validateData($request);
        $data['image_path'] = $this->storeImage($request);

        $fish = $request->user()->fishes()->create($data);
        $fish->load(['species', 'father', 'mother'])
            ->loadCount(['childrenAsFather', 'childrenAsMother']);

        return new FishResource($fish);
    }

    // PUT /api/fishes/{fish}
    public function update(Request $request, Fish $fish)
    {
        $this->authorizeOwner($request, $fish);
        $data = $this->validateData($request, $fish->id);

        if ($path = $this->storeImage($request)) {
            if ($fish->image_path) {
                Storage::disk('public')->delete($fish->image_path);
            }
            $data['image_path'] = $path;
        }

        $fish->update($data);
        $fish->load(['species', 'father', 'mother'])
            ->loadCount(['childrenAsFather', 'childrenAsMother']);

        return new FishResource($fish);
    }

    // DELETE /api/fishes/{fish}
    public function destroy(Request $request, Fish $fish)
    {
        $this->authorizeOwner($request, $fish);
        if ($fish->image_path) {
            Storage::disk('public')->delete($fish->image_path);
        }
        $fish->delete();

        return response()->json(['message' => 'Ikan dihapus.']);
    }

    private function validateData(Request $request, ?int $ignoreId = null): array
    {
        $userId = $request->user()->id;

        $data = $request->validate([
            'name' => 'required|string|max:255',
            'sex' => 'required|in:male,female,unknown',
            'fish_species_id' => 'nullable|exists:fish_species,id',
            'birth_date' => 'nullable|date',
            'father_id' => 'nullable|exists:fishes,id',
            'mother_id' => 'nullable|exists:fishes,id',
            'length_cm' => 'nullable|numeric|min:0',
            'weight_g' => 'nullable|integer|min:0',
            'notes' => 'nullable|string|max:1000',
            'image' => 'nullable|image|max:8192',
        ]);

        // Pastikan induk yang dipilih milik user & bukan diri sendiri
        foreach (['father_id', 'mother_id'] as $key) {
            if (! empty($data[$key])) {
                $parent = Fish::find($data[$key]);
                if (! $parent || $parent->user_id !== $userId || $parent->id === $ignoreId) {
                    unset($data[$key]);
                }
            }
        }

        unset($data['image']);

        return $data;
    }

    private function storeImage(Request $request): ?string
    {
        return $request->hasFile('image')
            ? $request->file('image')->store('fishes', 'public')
            : null;
    }

    private function authorizeOwner(Request $request, Fish $fish): void
    {
        abort_unless($fish->user_id === $request->user()->id, 403, 'Bukan ikan kamu.');
    }
}

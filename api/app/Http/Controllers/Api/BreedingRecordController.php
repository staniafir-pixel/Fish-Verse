<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BreedingRecordResource;
use App\Models\BreedingRecord;
use Illuminate\Http\Request;

class BreedingRecordController extends Controller
{
    // GET /api/breeding-records
    public function index(Request $request)
    {
        $records = $request->user()->breedingRecords()
            ->with(['father', 'mother'])
            ->latest('spawn_date')
            ->get();

        return BreedingRecordResource::collection($records);
    }

    // POST /api/breeding-records
    public function store(Request $request)
    {
        $data = $request->validate([
            'father_id' => 'nullable|exists:fishes,id',
            'mother_id' => 'nullable|exists:fishes,id',
            'spawn_date' => 'required|date',
            'offspring_count' => 'nullable|integer|min:0',
            'notes' => 'nullable|string|max:1000',
        ]);

        $record = $request->user()->breedingRecords()->create($data);
        $record->load(['father', 'mother']);

        return new BreedingRecordResource($record);
    }

    // DELETE /api/breeding-records/{breedingRecord}
    public function destroy(Request $request, BreedingRecord $breedingRecord)
    {
        abort_unless($breedingRecord->user_id === $request->user()->id, 403, 'Bukan catatan kamu.');
        $breedingRecord->delete();

        return response()->json(['message' => 'Catatan dihapus.']);
    }
}

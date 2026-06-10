<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\CareScheduleResource;
use App\Models\CareSchedule;
use Illuminate\Http\Request;

class CareScheduleController extends Controller
{
    // Jumlah hari per frekuensi
    private function intervalDays(string $frequency, ?int $custom): int
    {
        return match ($frequency) {
            'harian' => 1,
            'mingguan' => 7,
            'bulanan' => 30,
            'custom' => max(1, (int) $custom),
            default => 7,
        };
    }

    // GET /api/care-schedules
    public function index(Request $request)
    {
        $items = $request->user()->careSchedules()
            ->orderBy('next_due_at')
            ->get();

        return CareScheduleResource::collection($items);
    }

    // POST /api/care-schedules
    public function store(Request $request)
    {
        $data = $this->validateData($request);

        $schedule = $request->user()->careSchedules()->create([
            'title' => $data['title'],
            'care_type' => $data['care_type'],
            'frequency' => $data['frequency'],
            'interval_days' => $data['frequency'] === 'custom' ? $data['interval_days'] : null,
            'next_due_at' => $data['next_due_at'],
            'is_active' => true,
            'notes' => $data['notes'] ?? null,
        ]);

        return new CareScheduleResource($schedule);
    }

    // PUT /api/care-schedules/{careSchedule}
    public function update(Request $request, CareSchedule $careSchedule)
    {
        $this->authorizeOwner($request, $careSchedule);
        $data = $this->validateData($request);

        $careSchedule->update([
            'title' => $data['title'],
            'care_type' => $data['care_type'],
            'frequency' => $data['frequency'],
            'interval_days' => $data['frequency'] === 'custom' ? $data['interval_days'] : null,
            'next_due_at' => $data['next_due_at'],
            'notes' => $data['notes'] ?? null,
        ]);

        return new CareScheduleResource($careSchedule);
    }

    // DELETE /api/care-schedules/{careSchedule}
    public function destroy(Request $request, CareSchedule $careSchedule)
    {
        $this->authorizeOwner($request, $careSchedule);
        $careSchedule->delete();

        return response()->json(['message' => 'Jadwal dihapus.']);
    }

    // POST /api/care-schedules/{careSchedule}/done — tandai selesai & jadwal ulang
    public function markDone(Request $request, CareSchedule $careSchedule)
    {
        $this->authorizeOwner($request, $careSchedule);

        $careSchedule->logs()->create(['done_at' => now()]);

        $days = $this->intervalDays($careSchedule->frequency, $careSchedule->interval_days);
        $careSchedule->update([
            'last_done_at' => now(),
            'next_due_at' => now()->addDays($days),
        ]);

        return new CareScheduleResource($careSchedule);
    }

    private function validateData(Request $request): array
    {
        return $request->validate([
            'title' => 'required|string|max:255',
            'care_type' => 'required|in:ganti_air,pakan,cek_parameter,bersih_filter,lainnya',
            'frequency' => 'required|in:harian,mingguan,bulanan,custom',
            'interval_days' => 'nullable|integer|min:1|max:365',
            'next_due_at' => 'required|date',
            'notes' => 'nullable|string|max:500',
        ]);
    }

    private function authorizeOwner(Request $request, CareSchedule $careSchedule): void
    {
        abort_unless($careSchedule->user_id === $request->user()->id, 403, 'Bukan jadwal kamu.');
    }
}

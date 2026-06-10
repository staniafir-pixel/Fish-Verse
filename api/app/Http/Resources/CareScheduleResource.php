<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CareScheduleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'care_type' => $this->care_type,
            'frequency' => $this->frequency,
            'interval_days' => $this->interval_days,
            'next_due_at' => $this->next_due_at?->toDateString(),
            'last_done_at' => $this->last_done_at?->toDateString(),
            'is_active' => (bool) $this->is_active,
            'notes' => $this->notes,
            'is_overdue' => $this->next_due_at ? $this->next_due_at->isPast() : false,
        ];
    }
}

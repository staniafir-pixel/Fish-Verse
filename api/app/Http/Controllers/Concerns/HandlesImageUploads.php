<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

trait HandlesImageUploads
{
    /**
     * Simpan file dari $request->file($field) (array) ke disk public,
     * lalu buat record di relasi morphMany images() milik $model.
     */
    protected function saveImages(Request $request, Model $model, string $folder, string $field = 'images'): void
    {
        if (! $request->hasFile($field)) {
            return;
        }

        foreach ((array) $request->file($field) as $i => $file) {
            $path = $file->store($folder, 'public');
            $model->images()->create(['path' => $path, 'sort_order' => $i]);
        }
    }

    /** Hapus semua file gambar + record milik $model. */
    protected function deleteImages(Model $model): void
    {
        foreach ($model->images as $img) {
            Storage::disk('public')->delete($img->path);
            $img->delete();
        }
    }
}

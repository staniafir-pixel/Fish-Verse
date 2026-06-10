<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fish_species', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('latin_name')->nullable();
            $table->string('slug')->unique();
            $table->enum('category', ['laut', 'tawar', 'hias', 'predator'])->default('hias');
            $table->enum('rarity', ['common', 'rare', 'epic'])->default('common');
            $table->text('description')->nullable();
            $table->string('habitat')->nullable();
            $table->string('diet')->nullable();
            $table->decimal('max_size_cm', 6, 1)->nullable();
            $table->string('care_level')->nullable();      // Pemula / Menengah / Expert
            $table->decimal('water_ph_min', 3, 1)->nullable();
            $table->decimal('water_ph_max', 3, 1)->nullable();
            $table->string('temperament')->nullable();
            $table->string('image_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fish_species');
    }
};

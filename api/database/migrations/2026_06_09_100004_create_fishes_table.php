<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fishes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('fish_species_id')->nullable()->constrained('fish_species')->nullOnDelete();
            $table->string('name');
            $table->enum('sex', ['male', 'female', 'unknown'])->default('unknown');
            $table->date('birth_date')->nullable();

            // Silsilah (self-reference)
            $table->foreignId('father_id')->nullable()->constrained('fishes')->nullOnDelete();
            $table->foreignId('mother_id')->nullable()->constrained('fishes')->nullOnDelete();

            // Pengukuran kontes (leaderboard & trophy)
            $table->decimal('length_cm', 6, 1)->nullable();
            $table->unsignedInteger('weight_g')->nullable();

            // Verifikasi admin
            $table->timestamp('verified_at')->nullable();
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();

            $table->text('notes')->nullable();
            $table->string('image_path')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fishes');
    }
};

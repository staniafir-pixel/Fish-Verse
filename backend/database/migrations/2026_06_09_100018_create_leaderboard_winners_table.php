<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('leaderboard_winners', function (Blueprint $table) {
            $table->id();
            $table->string('period', 7);   // format YYYY-MM
            $table->enum('category', ['weight', 'length']);
            $table->foreignId('fish_id')->constrained('fishes')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('voucher_id')->nullable()->constrained('vouchers')->nullOnDelete();
            $table->timestamps();

            $table->unique(['period', 'category']);   // 1 pemenang per kategori per bulan
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('leaderboard_winners');
    }
};

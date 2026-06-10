<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('breeding_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('father_id')->nullable()->constrained('fishes')->nullOnDelete();
            $table->foreignId('mother_id')->nullable()->constrained('fishes')->nullOnDelete();
            $table->date('spawn_date');
            $table->unsignedInteger('offspring_count')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('breeding_records');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('care_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('aquarium_id')->nullable()->constrained('aquariums')->nullOnDelete();
            $table->string('title');
            $table->enum('care_type', ['ganti_air', 'pakan', 'cek_parameter', 'bersih_filter', 'lainnya'])->default('lainnya');
            $table->enum('frequency', ['harian', 'mingguan', 'bulanan', 'custom'])->default('mingguan');
            $table->unsignedInteger('interval_days')->nullable();   // dipakai saat frequency = custom
            $table->timestamp('next_due_at');
            $table->timestamp('last_done_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('care_schedules');
    }
};

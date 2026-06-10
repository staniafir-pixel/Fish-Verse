<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->decimal('length_cm', 6, 1)->nullable()->after('caption');
            $table->unsignedInteger('weight_g')->nullable()->after('length_cm');
            $table->string('species_name')->nullable()->after('weight_g');   // jenis ikan
            $table->string('catch_location')->nullable()->after('species_name');
            $table->date('caught_at')->nullable()->after('catch_location');
        });
    }

    public function down(): void
    {
        Schema::table('posts', function (Blueprint $table) {
            $table->dropColumn(['length_cm', 'weight_g', 'species_name', 'catch_location', 'caught_at']);
        });
    }
};

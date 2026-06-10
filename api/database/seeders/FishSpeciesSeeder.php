<?php

namespace Database\Seeders;

use App\Models\FishSpecies;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class FishSpeciesSeeder extends Seeder
{
    public function run(): void
    {
        $species = [
            ['name' => 'Nemo (Clownfish)', 'latin_name' => 'Amphiprion ocellaris', 'category' => 'laut', 'rarity' => 'common', 'habitat' => 'Laut Tropis Indo-Pasifik', 'diet' => 'Omnivora', 'max_size_cm' => 11, 'care_level' => 'Pemula'],
            ['name' => 'Blue Tang', 'latin_name' => 'Paracanthurus hepatus', 'category' => 'laut', 'rarity' => 'rare', 'habitat' => 'Karang Indo-Pasifik', 'diet' => 'Herbivora', 'max_size_cm' => 31, 'care_level' => 'Menengah'],
            ['name' => 'Mandarin Fish', 'latin_name' => 'Synchiropus splendidus', 'category' => 'hias', 'rarity' => 'epic', 'habitat' => 'Terumbu karang Pasifik', 'diet' => 'Karnivora', 'max_size_cm' => 6, 'care_level' => 'Expert'],
            ['name' => 'Koi', 'latin_name' => 'Cyprinus rubrofuscus', 'category' => 'hias', 'rarity' => 'common', 'habitat' => 'Kolam air tawar', 'diet' => 'Omnivora', 'max_size_cm' => 90, 'care_level' => 'Pemula'],
            ['name' => 'Arwana Super Red', 'latin_name' => 'Scleropages formosus', 'category' => 'tawar', 'rarity' => 'epic', 'habitat' => 'Sungai Asia Tenggara', 'diet' => 'Karnivora', 'max_size_cm' => 90, 'care_level' => 'Menengah'],
            ['name' => 'Piranha', 'latin_name' => 'Pygocentrus nattereri', 'category' => 'predator', 'rarity' => 'rare', 'habitat' => 'Sungai Amazon', 'diet' => 'Karnivora', 'max_size_cm' => 33, 'care_level' => 'Menengah'],
            ['name' => 'Discus', 'latin_name' => 'Symphysodon aequifasciatus', 'category' => 'hias', 'rarity' => 'rare', 'habitat' => 'Sungai Amazon', 'diet' => 'Omnivora', 'max_size_cm' => 20, 'care_level' => 'Expert'],
            ['name' => 'Seahorse', 'latin_name' => 'Hippocampus kuda', 'category' => 'laut', 'rarity' => 'rare', 'habitat' => 'Padang lamun pesisir', 'diet' => 'Karnivora', 'max_size_cm' => 30, 'care_level' => 'Expert'],
            ['name' => 'Betta Fighter', 'latin_name' => 'Betta splendens', 'category' => 'hias', 'rarity' => 'common', 'habitat' => 'Rawa air tawar', 'diet' => 'Karnivora', 'max_size_cm' => 7, 'care_level' => 'Pemula'],
            ['name' => 'Lionfish', 'latin_name' => 'Pterois volitans', 'category' => 'predator', 'rarity' => 'rare', 'habitat' => 'Terumbu Indo-Pasifik', 'diet' => 'Karnivora', 'max_size_cm' => 38, 'care_level' => 'Menengah'],
            ['name' => 'Guppy', 'latin_name' => 'Poecilia reticulata', 'category' => 'tawar', 'rarity' => 'common', 'habitat' => 'Air tawar tropis', 'diet' => 'Omnivora', 'max_size_cm' => 6, 'care_level' => 'Pemula'],
            ['name' => 'Angel Fish', 'latin_name' => 'Pterophyllum scalare', 'category' => 'tawar', 'rarity' => 'common', 'habitat' => 'Sungai Amazon', 'diet' => 'Omnivora', 'max_size_cm' => 15, 'care_level' => 'Pemula'],
        ];

        foreach ($species as $s) {
            $s['slug'] = Str::slug($s['name']);
            $s['description'] = $s['description'] ?? "Spesies {$s['name']} ({$s['latin_name']}).";
            FishSpecies::updateOrCreate(['slug' => $s['slug']], $s);
        }
    }
}

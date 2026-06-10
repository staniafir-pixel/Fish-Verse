<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Detection;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DetectionController extends Controller
{
    // POST /api/detect  — unggah foto, deteksi jenis ikan
    public function store(Request $request)
    {
        $request->validate([
            'image' => 'required|image|max:8192',
        ]);

        $path = $request->file('image')->store('detections', 'public');
        $fullPath = $request->file('image')->getRealPath();
        $mime = $request->file('image')->getMimeType();

        $key = config('services.gemini.key');

        if ($key) {
            $result = $this->detectWithGemini($key, $fullPath, $mime);
            $mode = $result ? 'gemini' : 'mock';
            $result = $result ?: $this->mockResult();
        } else {
            $result = $this->mockResult();
            $mode = 'mock';
        }

        $detection = Detection::create([
            'user_id' => $request->user()?->id,
            'image_path' => $path,
            'result_name' => $result['name'] ?? null,
            'result_latin' => $result['latin'] ?? null,
            'confidence' => $result['confidence'] ?? null,
            'facts' => $result['facts'] ?? null,
            'raw_response' => ['mode' => $mode],
        ]);

        return response()->json([
            'data' => [
                'id' => $detection->id,
                'mode' => $mode,
                'image_url' => config('app.url') . '/storage/' . $path,
                'name' => $result['name'] ?? null,
                'latin' => $result['latin'] ?? null,
                'confidence' => $result['confidence'] ?? null,
                'facts' => $result['facts'] ?? [],
            ],
        ]);
    }

    // ====== Panggil Gemini Vision ======
    private function detectWithGemini(string $key, string $filePath, string $mime): ?array
    {
        try {
            $base64 = base64_encode(file_get_contents($filePath));
            $model = config('services.gemini.model');

            $prompt = 'Identifikasi spesies ikan pada gambar ini. Jawab HANYA dengan JSON valid '
                . '(tanpa teks lain, tanpa markdown) berformat: '
                . '{"name":"nama umum (Indonesia)","latin":"nama latin","confidence":angka 70-99,'
                . '"habitat":"habitat singkat","ukuran":"ukuran dewasa","diet":"jenis makanan",'
                . '"status":"status konservasi IUCN","level":"tingkat perawatan (Pemula/Menengah/Expert)"}';

            $res = Http::timeout(30)->post(
                "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$key}",
                [
                    'contents' => [[
                        'parts' => [
                            ['text' => $prompt],
                            ['inline_data' => ['mime_type' => $mime, 'data' => $base64]],
                        ],
                    ]],
                ]
            );

            if (! $res->successful()) {
                Log::warning('Gemini gagal', ['status' => $res->status(), 'body' => $res->body()]);
                return null;
            }

            $text = data_get($res->json(), 'candidates.0.content.parts.0.text', '');
            $text = trim(preg_replace('/```json|```/', '', $text));
            $json = json_decode($text, true);

            if (! is_array($json) || empty($json['name'])) {
                return null;
            }

            return [
                'name' => $json['name'],
                'latin' => $json['latin'] ?? null,
                'confidence' => (int) ($json['confidence'] ?? 90),
                'facts' => [
                    'Habitat' => $json['habitat'] ?? '-',
                    'Ukuran' => $json['ukuran'] ?? '-',
                    'Diet' => $json['diet'] ?? '-',
                    'Status Konservasi' => $json['status'] ?? '-',
                    'Level Perawatan' => $json['level'] ?? '-',
                ],
            ];
        } catch (\Throwable $e) {
            Log::warning('Gemini error: ' . $e->getMessage());
            return null;
        }
    }

    // ====== Hasil contoh (sebelum API key Gemini diisi) ======
    private function mockResult(): array
    {
        $samples = [
            ['name' => 'Clownfish (Nemo)', 'latin' => 'Amphiprion ocellaris', 'confidence' => 94,
                'facts' => ['Habitat' => 'Laut Tropis Indo-Pasifik', 'Ukuran' => '8–11 cm', 'Diet' => 'Omnivora', 'Status Konservasi' => 'Least Concern', 'Level Perawatan' => 'Pemula']],
            ['name' => 'Blue Tang', 'latin' => 'Paracanthurus hepatus', 'confidence' => 89,
                'facts' => ['Habitat' => 'Karang Indo-Pasifik', 'Ukuran' => '25–31 cm', 'Diet' => 'Herbivora', 'Status Konservasi' => 'Least Concern', 'Level Perawatan' => 'Menengah']],
            ['name' => 'Koi', 'latin' => 'Cyprinus rubrofuscus', 'confidence' => 91,
                'facts' => ['Habitat' => 'Kolam air tawar', 'Ukuran' => '60–90 cm', 'Diet' => 'Omnivora', 'Status Konservasi' => 'Vulnerable', 'Level Perawatan' => 'Pemula']],
            ['name' => 'Betta', 'latin' => 'Betta splendens', 'confidence' => 96,
                'facts' => ['Habitat' => 'Rawa air tawar', 'Ukuran' => '6–7 cm', 'Diet' => 'Karnivora', 'Status Konservasi' => 'Vulnerable', 'Level Perawatan' => 'Pemula']],
        ];

        return $samples[array_rand($samples)];
    }
}

# Aquavi — Desain Database (MySQL)

Satu database `aquavi` dipakai bersama oleh website (React) dan aplikasi (Flutter)
melalui backend Laravel. Dokumen ini menjelaskan seluruh tabel untuk 9 fitur.

## Diagram relasi (ERD)

```mermaid
erDiagram
    users ||--o{ fishes : "punya"
    users ||--o{ listings : "menjual"
    users ||--o{ orders : "membeli"
    users ||--o{ detections : "scan AI"
    users ||--o{ aquariums : "punya"
    users ||--o{ care_schedules : "atur"
    users ||--o{ forum_threads : "buat"
    users ||--o{ forum_replies : "balas"
    users ||--o{ posts : "posting"
    users ||--o{ comments : "komentar"
    users ||--o{ post_likes : "suka"
    users ||--o{ follows : "follow"
    users ||--o{ vouchers : "punya"
    users ||--o{ trophies : "pajang"

    fish_species ||--o{ fishes : "spesies"
    fish_species ||--o{ listings : "spesies"

    fishes ||--o{ fishes : "induk (ayah/ibu)"
    fishes ||--o{ breeding_records : "ayah"
    fishes ||--o{ posts : "ditandai"
    fishes ||--o{ trophies : "ikan terbaik"
    fishes ||--o{ leaderboard_winners : "pemenang"

    listings ||--o{ orders : "dipesan"
    aquariums ||--o{ care_schedules : "untuk"
    care_schedules ||--o{ care_logs : "riwayat"

    forum_threads ||--o{ forum_replies : "punya balasan"
    forum_replies ||--o{ forum_replies : "balasan bersarang"

    posts ||--o{ comments : "punya komentar"
    posts ||--o{ post_likes : "disukai"

    vouchers ||--o{ leaderboard_winners : "hadiah"

    listings ||--o{ images : "morph"
    forum_threads ||--o{ images : "morph"
    forum_replies ||--o{ images : "morph"
    posts ||--o{ images : "morph"
    fishes ||--o{ images : "morph"
```

## Tabel inti (bawaan Laravel/Sanctum)

- **users** — bawaan Breeze (`id, name, email, password, ...`), ditambah kolom profil:
  `username, avatar_path, bio, country`.
- **password_reset_tokens, sessions** — bawaan Laravel.
- **personal_access_tokens** — bawaan Sanctum (token untuk mobile Flutter).

## Fitur 1 — Jenis Ikan (ensiklopedia)

**fish_species**: `id, name, latin_name, slug, category(laut|tawar|hias|predator),
rarity(common|rare|epic), description, habitat, diet, max_size_cm, care_level,
water_ph_min, water_ph_max, temperament, image_path, timestamps`.

## Fitur 2 — Jual Beli (marketplace)

- **listings**: `id, user_id(penjual), fish_species_id?, title, description, price,
  stock, location, status(active|sold|inactive), timestamps`.
- **orders** (sederhana): `id, buyer_id, listing_id, quantity, total_price,
  status(pending|paid|shipped|done|cancelled), timestamps`.
- Foto listing disimpan via tabel **images** (polymorphic, lihat bawah).

## Fitur 3 — Deteksi AI (Gemini)

**detections**: `id, user_id, image_path, result_name, result_latin,
confidence, facts(json), raw_response(json), created_at`.

## Fitur 4 — Jadwal & Pengingat Perawatan

- **aquariums**: `id, user_id, name, volume_liters?, type?, notes?, timestamps`.
- **care_schedules**: `id, user_id, aquarium_id?, title,
  care_type(ganti_air|pakan|cek_parameter|bersih_filter|lainnya),
  frequency(harian|mingguan|bulanan|custom), interval_days?, next_due_at,
  last_done_at?, is_active, notes?, timestamps`.
- **care_logs**: `id, care_schedule_id, done_at, notes?, timestamps`.

## Fitur 5 — Forum Konsultasi Penyakit (dengan gambar)

- **forum_threads**: `id, user_id, title, body, category, status(open|answered),
  views, timestamps`.
- **forum_replies**: `id, forum_thread_id, user_id, parent_id?(balasan bersarang),
  body, is_best_answer, timestamps`.
- Gambar gejala via tabel **images** (polymorphic).

## Fitur 6 — Silsilah & Catatan Breeding

- **fishes** (ikan milik user, juga dipakai leaderboard & trophy):
  `id, user_id, fish_species_id?, name, sex(male|female|unknown), birth_date?,
  father_id?(->fishes), mother_id?(->fishes), length_cm?, weight_g?, notes?,
  image_path?, verified_at?, verified_by?(->users), timestamps`.
- **breeding_records**: `id, user_id, father_id?(->fishes), mother_id?(->fishes),
  spawn_date, offspring_count?, notes?, timestamps`.
- Silsilah dibentuk dari `fishes.father_id` & `fishes.mother_id` (self-reference).

## Fitur 7 — Sosmed Khusus Ikan

- **posts**: `id, user_id, fish_id?, caption, timestamps`.
- **post_likes**: `id, post_id, user_id, timestamps` (unik per pasangan).
- **comments**: `id, post_id, user_id, body, timestamps`.
- **follows**: `id, follower_id, following_id, timestamps` (unik per pasangan).
- Foto post via tabel **images** (polymorphic).

## Fitur 8 — Leaderboard Bulanan (terberat / terpanjang)

- Peringkat dihitung dari **fishes** yang `verified_at` terisi
  (`length_cm`, `weight_g`) pada bulan tertentu.
- **leaderboard_winners** (arsip pemenang + hadiah): `id, period(YYYY-MM),
  category(weight|length), fish_id, user_id, voucher_id?, timestamps`.
- **vouchers**: `id, code, user_id?, discount_percent?, discount_amount?,
  valid_until?, used_at?, timestamps`.

## Fitur 9 — Virtual Trophy Room

**trophies**: `id, user_id, fish_id, caption?,
record_type(longest|heaviest|custom), display_order, is_public, timestamps`.
Hanya ikan dengan `verified_at` yang tampil di galeri publik.

## Tabel pendukung

**images** (polymorphic, satu tabel untuk semua upload gambar):
`id, imageable_type, imageable_id, path, sort_order, timestamps`.
Dipakai oleh listings, forum_threads, forum_replies, posts, fishes.

## Catatan desain

- Semua foreign key pakai `cascadeOnDelete` agar data anak ikut terhapus rapi.
- Gambar tunggal (avatar, foto ikan utama, foto deteksi) cukup kolom `*_path`.
  Gambar jamak (galeri listing/post/forum) pakai tabel `images` polymorphic.
- Pengukuran kontes (`length_cm`, `weight_g`) + verifikasi admin menyatukan
  fitur 6, 8, 9 lewat satu tabel `fishes` — hemat dan konsisten.

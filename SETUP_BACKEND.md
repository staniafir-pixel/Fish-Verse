# Aquavi — Setup Backend Laravel + Database (Phase 2)

Panduan ini untuk MacBook + XAMPP. Backend dibuat di `~/Desktop/Aquavi/api`.
File database (migration, model, seeder) sudah saya siapkan di folder
`~/Desktop/Aquavi/backend` — tinggal disalin setelah project Laravel dibuat.

> Auth: kita pakai **Laravel Breeze (stack API)**, yang otomatis memasang
> **Sanctum**. Web (React) login pakai cookie/Sanctum SPA, mobile (Flutter)
> pakai token Sanctum — keduanya satu backend & satu database.

---

## 0. Prasyarat

Pastikan di Terminal jalan:

```bash
php -v        # butuh PHP >= 8.2 (punya XAMPP atau Homebrew)
composer -V   # kalau belum ada: https://getcomposer.org/download
node -v && npm -v
```

Kalau `php` menunjuk PHP lama, pakai PHP XAMPP:
`/Applications/XAMPP/xamppfiles/bin/php` (atau tambahkan ke PATH).

Nyalakan **MySQL** dari XAMPP Control / `manager-osx`.

---

## 1. Buat database

Buka phpMyAdmin (`http://localhost/phpmyadmin`) → buat database baru bernama
**`aquavi`** (collation `utf8mb4_unicode_ci`). Atau via terminal:

```bash
/Applications/XAMPP/xamppfiles/bin/mysql -u root -e "CREATE DATABASE aquavi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

---

## 2. Buat project Laravel

```bash
cd ~/Desktop/Aquavi
composer create-project laravel/laravel api
cd api
```

---

## 3. Pasang Breeze (API) + Sanctum

```bash
composer require laravel/breeze --dev
php artisan breeze:install api
```

Ini otomatis: memasang Sanctum, membuat endpoint `register`, `login`,
`logout`, `user`, dan menyiapkan middleware API.

---

## 4. Konfigurasi `.env`

Edit `~/Desktop/Aquavi/api/.env` — bagian database & frontend:

```env
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=aquavi
DB_USERNAME=root
DB_PASSWORD=

# Sanctum SPA (agar React di :5173 bisa login)
SANCTUM_STATEFUL_DOMAINS=localhost:5173,127.0.0.1:5173
SESSION_DOMAIN=localhost
```

(Password root XAMPP default kosong. Kalau kamu set password, isi `DB_PASSWORD`.)

---

## 5. Salin file database yang sudah disiapkan

Dari folder `~/Desktop/Aquavi`:

```bash
cd ~/Desktop/Aquavi
cp backend/app/Models/*.php           api/app/Models/
cp backend/database/migrations/*.php  api/database/migrations/
cp backend/database/seeders/*.php     api/database/seeders/
```

> Catatan: `app/Models/User.php` akan menimpa bawaan Laravel — itu memang
> disengaja (sudah berisi relasi + Sanctum).

Lalu daftarkan seeder. Buka `api/database/seeders/DatabaseSeeder.php`,
di dalam method `run()` tambahkan:

```php
$this->call([
    \Database\Seeders\FishSpeciesSeeder::class,
]);
```

---

## 6. Migrate + seed

```bash
cd ~/Desktop/Aquavi/api
php artisan migrate
php artisan db:seed --class=FishSpeciesSeeder
php artisan storage:link   # agar foto upload bisa diakses publik
```

Cek di phpMyAdmin: ~24 tabel terbentuk dan tabel `fish_species` terisi 12 baris.

---

## 7. Jalankan server

```bash
php artisan serve   # http://localhost:8000
```

**Verifikasi backend + database** (cara paling andal):

```bash
php artisan migrate:status                                  # semua harus 'Ran'
php artisan tinker --execute="echo App\Models\FishSpecies::count();"   # harus 12
```

> Catatan: endpoint `/register` bawaan Breeze API memakai alur **Sanctum SPA**
> (butuh cookie CSRF lewat `GET /sanctum/csrf-cookie` dulu). Jadi `curl` polos ke
> `/register` akan balas **419 Page Expired** — itu NORMAL, bukan error. React
> nanti menangani CSRF otomatis (axios `withCredentials`). Tak perlu tes manual.

---

## Struktur file Phase 2

```
Aquavi/
├── DATABASE.md          # desain skema + ERD
├── SETUP_BACKEND.md     # panduan ini
├── backend/             # STAGING (disalin ke api/ di langkah 5)
│   ├── app/Models/      # 22 model Eloquent
│   └── database/
│       ├── migrations/  # 20 migration
│       └── seeders/     # FishSpeciesSeeder
├── api/                 # project Laravel (kamu buat di langkah 2)
└── web/                 # frontend React (Phase 1)
```

## Berikutnya (Phase 3 — finishing website)

Setelah backend jalan, kita lanjut: bikin API resource & controller
(CRUD untuk listing, forum, post, dll), sambungkan React ke API,
auth flow Sanctum di React, integrasi **Gemini** untuk deteksi ikan,
upload gambar, leaderboard, dan trophy room.

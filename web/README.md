# Aquavi — Website (Frontend React)

Platform komunitas akuarium. Ini adalah **frontend website** (React + Vite).
Backend Laravel & database MySQL dibangun pada tahap berikutnya.

## Prasyarat (MacBook)

- Node.js + npm (kamu sudah punya)
- Backend Laravel belum diperlukan untuk menjalankan tampilan ini

## Cara menjalankan

```bash
cd ~/Desktop/Aquavi/web
npm install        # sekali saja, mengunduh dependency
npm run dev        # menjalankan dev server
```

Buka URL yang muncul (biasanya `http://localhost:5173`).

## Struktur folder

```
web/
├── index.html              # entry HTML + import font (placeholder)
├── package.json            # dependency & script
├── vite.config.js          # config Vite + proxy /api -> Laravel
├── public/
│   └── fish-favicon.svg
└── src/
    ├── main.jsx            # bootstrap React + Router
    ├── App.jsx             # layout + semua route
    ├── index.css           # THEME GLOBAL (warna & font ada di sini)
    ├── routes.js           # daftar menu navbar (sumber tunggal)
    ├── components/
    │   ├── Navbar.jsx/.css        # floating pill navbar (gaya Nusantara)
    │   ├── OceanBackground.jsx/.css # ikan bergerak + gelembung
    │   ├── Footer.jsx/.css
    │   ├── Placeholder.jsx/.css   # placeholder gambar
    │   └── PageScaffold.jsx/.css  # kerangka halaman fitur
    └── pages/
        ├── Home.jsx/.css          # BERANDA (sudah lengkap)
        ├── FishTypes.jsx          # Jenis Ikan
        ├── Marketplace.jsx        # Jual Beli
        ├── AiDetection.jsx        # Deteksi AI (Gemini)
        ├── Forum.jsx              # Forum penyakit
        ├── Social.jsx            # Sosmed ikan
        ├── Leaderboard.jsx
        ├── TrophyRoom.jsx
        ├── CareSchedule.jsx       # Jadwal perawatan
        ├── Breeding.jsx
        ├── Login.jsx / Register.jsx  # UI auth (disambung Breeze nanti)
        ├── Profile.jsx
        └── NotFound.jsx
```

## Status saat ini (Phase 1)

- [x] Struktur project + routing semua halaman
- [x] Navbar floating pill tema aquarium
- [x] Background ikan bergerak + gelembung
- [x] Halaman **Beranda** lengkap (hero, fitur, CTA)
- [ ] Halaman fitur lain — masih kerangka (`PageScaffold`)
- [ ] Backend Laravel + MySQL (tahap 2)
- [ ] Integrasi API, auth Breeze, CRUD, Gemini (tahap 3)

## Mengubah tampilan

- **Warna**: edit variabel di bagian atas `src/index.css` (`:root`).
- **Font**: ganti `--font-heading` / `--font-body` di `src/index.css` dan link font di `index.html`.
- **Menu navbar**: edit `src/routes.js`.

## Catatan

Nama brand memakai **"Aquavi"** sesuai nama project (mockup tertulis "AquaVista" —
ganti mudah di `Navbar.jsx`, `Footer.jsx`, dan `index.html` bila perlu).

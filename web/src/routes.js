// Sumber tunggal daftar halaman Aquavi.
// Navbar & router membaca dari sini supaya konsisten.

export const navLinks = [
  { label: "Beranda", path: "/" },
  { label: "Jenis Ikan", path: "/jenis-ikan" },
  { label: "Jual Beli", path: "/jual-beli" },
  { label: "Deteksi AI", path: "/deteksi-ai" },
  {
    label: "Komunitas",
    path: "/forum",
    children: [
      { label: "Forum Konsultasi", path: "/forum" },
      { label: "Sosmed Ikan", path: "/sosmed" },
      { label: "Leaderboard", path: "/leaderboard" },
      { label: "Trophy Room", path: "/trophy-room" },
      { label: "Cari Member", path: "/cari" },
      { label: "Perawatan & Pengingat", path: "/perawatan" },
      { label: "Breeding & Silsilah", path: "/breeding" },
    ],
  },
];

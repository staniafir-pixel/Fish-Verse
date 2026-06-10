import { Link } from "react-router-dom";
import "./Home.css";

const features = [
  { icon: "🐠", title: "Jenis-Jenis Ikan", desc: "Ensiklopedia spesies ikan hias & habitatnya.", to: "/jenis-ikan" },
  { icon: "🛒", title: "Jual Beli Ikan", desc: "Marketplace ikan antar komunitas, aman & mudah.", to: "/jual-beli" },
  { icon: "🤖", title: "Deteksi AI", desc: "Unggah foto, AI mengenali jenis ikanmu seketika.", to: "/deteksi-ai" },
  { icon: "🗓️", title: "Jadwal Perawatan", desc: "Pengingat ganti air, pakan, dan perawatan akuarium.", to: "/perawatan" },
  { icon: "💬", title: "Forum Penyakit", desc: "Konsultasi penyakit ikan, lengkap dengan foto.", to: "/forum" },
  { icon: "🧬", title: "Silsilah Breeding", desc: "Catat garis keturunan ikan kontesmu.", to: "/breeding" },
  { icon: "📸", title: "Sosmed Ikan", desc: "Timeline khusus pecinta ikan, bagikan momenmu.", to: "/sosmed" },
  { icon: "🏆", title: "Leaderboard", desc: "Ikan terberat & terpanjang bulanan, raih voucher.", to: "/leaderboard" },
  { icon: "🥇", title: "Trophy Room", desc: "Galeri ikan terbaikmu yang sudah terverifikasi.", to: "/trophy-room" },
];

const stats = [
  { value: "2,400+", label: "Spesies Ikan" },
  { value: "18K", label: "Member Aktif" },
  { value: "50+", label: "Negara" },
];

export default function Home() {
  return (
    <>
      {/* ===== HERO ===== */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">🌊 World-Class Aquarium Platform</span>

          <h1 className="hero-title">
            Explore the
            <br />
            <span>Ocean Universe</span>
          </h1>

          <p className="hero-sub">
            Discover · Trade · Learn · Connect with the Global Aquarium Community
          </p>

          <div className="hero-btns">
            <Link to="/jenis-ikan" className="btn btn-primary">Explore Fish</Link>
            <Link to="/deteksi-ai" className="btn btn-outline">AI Detection</Link>
          </div>
        </div>

        <div className="hero-stats">
          {stats.map((s) => (
            <div className="stat" key={s.label}>
              <span className="stat-num">{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        <div className="scroll-indicator">
          <span>scroll</span>
          <div className="scroll-arrow" />
        </div>
      </section>

      {/* ===== FITUR ===== */}
      <section className="section" id="fitur">
        <div className="container">
          <h2 className="section-title">Semua yang Kamu Butuhkan</h2>
          <p className="section-subtitle">
            Sembilan fitur utama Aquavi dalam satu platform terpadu untuk pecinta ikan.
          </p>

          <div className="feature-grid">
            {features.map((f) => (
              <Link to={f.to} className="feature-card card" key={f.title}>
                <span className="feature-icon">{f.icon}</span>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
                <span className="feature-link">Selengkapnya →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA BAWAH ===== */}
      <section className="section cta-section">
        <div className="container cta-card card">
          <h2>Siap Bergabung dengan Komunitas Aquavi?</h2>
          <p>Daftar gratis dan mulai bagikan koleksi ikanmu hari ini.</p>
          <Link to="/register" className="btn btn-primary">Daftar Sekarang</Link>
        </div>
      </section>
    </>
  );
}

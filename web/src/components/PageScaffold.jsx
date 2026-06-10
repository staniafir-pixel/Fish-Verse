import Placeholder from "./Placeholder.jsx";
import "./PageScaffold.css";

/* Kerangka halaman fitur (sementara) — diisi lengkap di tahap berikutnya.
   Props:
   - title, subtitle  : judul halaman
   - badge            : teks pill kecil
   - features         : array string poin yang akan dibangun
   - cta              : { label } tombol contoh (opsional) */
export default function PageScaffold({ title, subtitle, badge, features = [] }) {
  return (
    <section className="section page-scaffold">
      <div className="container">
        <div className="page-head">
          {badge && <span className="pill-badge">{badge}</span>}
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>

        <div className="scaffold-grid">
          <div className="scaffold-info card">
            <h3>Yang akan dibangun di halaman ini</h3>
            <ul className="scaffold-list">
              {features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <p className="scaffold-note">
              Halaman ini masih kerangka. Konten & koneksi ke API Laravel
              ditambahkan pada tahap <strong>finishing website</strong>.
            </p>
          </div>

          <div className="scaffold-preview">
            <Placeholder label="Pratinjau Konten" ratio="4/3" />
          </div>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./TrophyRoom.css";

const fmtWeight = (g) =>
  g == null ? "-" : g >= 1000 ? `${(g / 1000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg` : `${g} g`;

export default function TrophyRoom() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get("/api/trophy-room")
      .then((res) => setData(res.data.data))
      .catch(() => setError("Gagal memuat trophy room."))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <section className="section trophy-page">
        <div className="container" style={{ textAlign: "center" }}>
          <span className="pill-badge">🥇 Galeri Prestasi</span>
          <h1 className="page-title" style={{ margin: "16px 0" }}>Virtual Trophy Room</h1>
          <p className="market-login-hint">
            <Link to="/login">Masuk</Link> untuk melihat trophy room-mu.
          </p>
        </div>
      </section>
    );
  }

  const RecordCard = ({ label, post, value }) =>
    post ? (
      <Link to={`/post/${post.id}`} className="record-card card">
        <div className="record-thumb">
          {post.images?.length ? <img src={post.images[0]} alt="" /> : <span>🐟</span>}
        </div>
        <div className="record-info">
          <span className="record-label">{label}</span>
          <span className="record-value">{value}</span>
          <span className="record-sub">
            {post.species_name || "Ikan"}
            {post.catch_location ? ` · ${post.catch_location}` : ""}
          </span>
        </div>
      </Link>
    ) : (
      <div className="record-card card empty">
        <span className="record-label">{label}</span>
        <span className="record-sub">Belum ada data</span>
      </div>
    );

  return (
    <section className="section trophy-page">
      <div className="container">
        <div className="page-head">
          <span className="pill-badge">🥇 Galeri Prestasi</span>
          <h1 className="page-title">Trophy Room {data ? `— ${data.user.name}` : ""}</h1>
          <p className="page-subtitle">Koleksi tangkapan terbaikmu yang tercatat panjang & beratnya.</p>
        </div>

        {loading && <p className="fish-state">Memuat…</p>}
        {error && <p className="fish-state error">{error}</p>}

        {data && (
          <>
            <div className="records">
              <RecordCard
                label="🏆 Terberat"
                post={data.records.heaviest}
                value={data.records.heaviest ? fmtWeight(data.records.heaviest.weight_g) : ""}
              />
              <RecordCard
                label="📏 Terpanjang"
                post={data.records.longest}
                value={data.records.longest ? `${data.records.longest.length_cm} cm` : ""}
              />
            </div>

            <h3 className="trophy-section-title">Semua Tangkapan ({data.total})</h3>

            {data.catches.length === 0 ? (
              <p className="fish-state">
                Belum ada tangkapan tercatat. Posting tangkapanmu dengan data panjang/berat di{" "}
                <Link to="/sosmed" style={{ color: "var(--cyan-bright)" }}>Sosmed</Link>.
              </p>
            ) : (
              <div className="trophy-grid">
                {data.catches.map((p) => (
                  <Link to={`/post/${p.id}`} className="trophy-card card" key={p.id}>
                    <div className="trophy-img">
                      {p.images?.length ? <img src={p.images[0]} alt="" /> : <span>🐟</span>}
                    </div>
                    <div className="trophy-body">
                      <p className="trophy-name">{p.species_name || "Ikan"}</p>
                      <div className="trophy-meta">
                        {p.weight_g != null && <span>⚖️ {fmtWeight(p.weight_g)}</span>}
                        {p.length_cm != null && <span>📏 {p.length_cm} cm</span>}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

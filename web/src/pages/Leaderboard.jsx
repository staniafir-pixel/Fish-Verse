import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api.js";
import "./Leaderboard.css";

const thisMonth = () => new Date().toISOString().slice(0, 7); // YYYY-MM

const fmtWeight = (g) =>
  g == null ? "-" : g >= 1000 ? `${(g / 1000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg` : `${g} g`;

// 1-3 medali; 4-10 emoji keycap; >10 pakai #N
const keycaps = ["4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣", "🔟"];
const medal = (i) => {
  if (i === 0) return "🥇";
  if (i === 1) return "🥈";
  if (i === 2) return "🥉";
  if (i <= 9) return keycaps[i - 3];
  return `#${i + 1}`;
};

export default function Leaderboard() {
  const [category, setCategory] = useState("weight");
  const [period, setPeriod] = useState(thisMonth());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get("/api/leaderboard", { params: { category, period } })
      .then((res) => setRows(res.data.data || []))
      .catch(() => setError("Gagal memuat leaderboard."))
      .finally(() => setLoading(false));
  }, [category, period]);

  const value = (p) => (category === "length" ? `${p.length_cm} cm` : fmtWeight(p.weight_g));

  return (
    <section className="section lb-page">
      <div className="container lb-container">
        <div className="page-head">
          <span className="pill-badge">🏆 Kompetisi Bulanan</span>
          <h1 className="page-title">Leaderboard</h1>
          <p className="page-subtitle">
            Peringkat dari data tangkapan yang diposting member. Pemenang berhak dapat voucher!
          </p>
        </div>

        <div className="lb-controls">
          <div className="lb-tabs">
            <button className={category === "weight" ? "active" : ""} onClick={() => setCategory("weight")}>
              ⚖️ Ikan Terberat
            </button>
            <button className={category === "length" ? "active" : ""} onClick={() => setCategory("length")}>
              📏 Ikan Terpanjang
            </button>
          </div>
          <input type="month" className="lb-month" value={period} onChange={(e) => setPeriod(e.target.value)} />
        </div>

        {loading && <p className="fish-state">Memuat…</p>}
        {error && <p className="fish-state error">{error}</p>}
        {!loading && !error && rows.length === 0 && (
          <p className="fish-state">Belum ada data tangkapan di bulan ini. Posting tangkapanmu di Sosmed!</p>
        )}

        <div className="lb-list">
          {rows.map((p, i) => (
            <Link className={`lb-row card ${i < 3 ? "top" : ""}`} key={p.id} to={`/post/${p.id}`}>
              <div className="lb-rank">{medal(i)}</div>
              <div className="lb-thumb">
                {p.images?.length ? <img src={p.images[0]} alt="" /> : <span>🐟</span>}
              </div>
              <div className="lb-info">
                <p className="lb-name">{p.author?.name}</p>
                <p className="lb-sub">
                  {p.species_name || "Ikan"}
                  {p.catch_location ? ` · ${p.catch_location}` : ""}
                </p>
              </div>
              <div className="lb-value">{value(p)}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

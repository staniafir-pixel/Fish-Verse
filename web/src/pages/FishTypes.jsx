import { useEffect, useState } from "react";
import api from "../lib/api.js";
import "./FishTypes.css";

const filters = [
  { key: "all", label: "Semua" },
  { key: "laut", label: "Ikan Laut" },
  { key: "tawar", label: "Ikan Tawar" },
  { key: "hias", label: "Ikan Hias" },
  { key: "predator", label: "Predator" },
];

const rarityLabel = { common: "Common", rare: "Rare", epic: "Epic" };

export default function FishTypes() {
  const [species, setSpecies] = useState([]);
  const [category, setCategory] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const params = {};
    if (category !== "all") params.category = category;
    if (q.trim()) params.q = q.trim();

    api
      .get("/api/fish-species", { params })
      .then((res) => {
        if (active) setSpecies(res.data.data || []);
      })
      .catch(() => {
        if (active) setError("Gagal memuat data. Pastikan server Laravel jalan di :8000.");
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [category, q]);

  return (
    <section className="section fish-page">
      <div className="container">
        <div className="page-head">
          <span className="pill-badge">🐟 Ensiklopedia Laut</span>
          <h1 className="page-title">Jenis Ikan</h1>
          <p className="page-subtitle">
            Database spesies ikan dari seluruh penjuru dunia.
          </p>
        </div>

        <div className="fish-controls">
          <div className="filter-bar">
            {filters.map((f) => (
              <button
                key={f.key}
                className={`filter-btn ${category === f.key ? "active" : ""}`}
                onClick={() => setCategory(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <input
            className="fish-search"
            type="search"
            placeholder="Cari nama / latin..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {loading && <p className="fish-state">Memuat data ikan…</p>}
        {error && <p className="fish-state error">{error}</p>}
        {!loading && !error && species.length === 0 && (
          <p className="fish-state">Tidak ada ikan yang cocok.</p>
        )}

        <div className="fish-grid">
          {species.map((f) => (
            <article className="fish-card card" key={f.id}>
              <div className={`fish-card-img rarity-bg-${f.rarity}`}>
                {f.image_path ? (
                  <img src={f.image_path} alt={f.name} />
                ) : (
                  <span className="fish-emoji">🐠</span>
                )}
                <span className={`rarity-badge rarity-${f.rarity}`}>
                  {rarityLabel[f.rarity] || f.rarity}
                </span>
              </div>
              <div className="fish-card-body">
                <h3 className="fish-name">{f.name}</h3>
                {f.latin_name && <p className="fish-latin">{f.latin_name}</p>}
                <div className="fish-meta">
                  <span className="fish-tag">{f.category}</span>
                  {f.care_level && <span className="fish-tag">{f.care_level}</span>}
                  {f.max_size_cm && <span className="fish-tag">{f.max_size_cm} cm</span>}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

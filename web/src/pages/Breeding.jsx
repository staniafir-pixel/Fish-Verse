import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { ensureCsrf } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Breeding.css";

const sexIcon = (s) => (s === "male" ? "♂" : s === "female" ? "♀" : "•");
const sexClass = (s) => (s === "male" ? "sex-male" : s === "female" ? "sex-female" : "sex-unknown");
const fmt = (d) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");

const emptyFish = { name: "", sex: "unknown", fish_species_id: "", birth_date: "", father_id: "", mother_id: "", notes: "" };
const emptyRec = { father_id: "", mother_id: "", spawn_date: "", offspring_count: "", notes: "" };

export default function Breeding() {
  const { user } = useAuth();
  const [fishes, setFishes] = useState([]);
  const [records, setRecords] = useState([]);
  const [species, setSpecies] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showFishForm, setShowFishForm] = useState(false);
  const [fishForm, setFishForm] = useState(emptyFish);
  const [fishImage, setFishImage] = useState(null);
  const [fishErr, setFishErr] = useState("");
  const [savingFish, setSavingFish] = useState(false);

  const [showRecForm, setShowRecForm] = useState(false);
  const [recForm, setRecForm] = useState(emptyRec);
  const [recErr, setRecErr] = useState("");

  const [expanded, setExpanded] = useState(null);
  const [detail, setDetail] = useState(null);

  const loadAll = () => {
    setLoading(true);
    Promise.all([api.get("/api/fishes"), api.get("/api/breeding-records")])
      .then(([f, r]) => {
        setFishes(f.data.data || []);
        setRecords(r.data.data || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    loadAll();
    api.get("/api/fish-species").then((res) => setSpecies(res.data.data || [])).catch(() => {});
  }, [user]);

  const onFish = (e) => setFishForm({ ...fishForm, [e.target.name]: e.target.value });
  const onRec = (e) => setRecForm({ ...recForm, [e.target.name]: e.target.value });

  const submitFish = async (e) => {
    e.preventDefault();
    setFishErr("");
    setSavingFish(true);
    try {
      await ensureCsrf();
      const fd = new FormData();
      Object.entries(fishForm).forEach(([k, v]) => { if (v !== "" && v != null) fd.append(k, v); });
      if (fishImage) fd.append("image", fishImage);
      await api.post("/api/fishes", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setFishForm(emptyFish);
      setFishImage(null);
      setShowFishForm(false);
      loadAll();
    } catch (err) {
      const errs = err?.response?.data?.errors;
      setFishErr(errs ? Object.values(errs).flat().join(" ") : "Gagal menyimpan ikan.");
    } finally {
      setSavingFish(false);
    }
  };

  const submitRec = async (e) => {
    e.preventDefault();
    setRecErr("");
    try {
      await ensureCsrf();
      await api.post("/api/breeding-records", recForm);
      setRecForm(emptyRec);
      setShowRecForm(false);
      loadAll();
    } catch (err) {
      const errs = err?.response?.data?.errors;
      setRecErr(errs ? Object.values(errs).flat().join(" ") : "Gagal menyimpan catatan.");
    }
  };

  const delFish = async (id) => {
    if (!confirm("Hapus ikan ini?")) return;
    try {
      await ensureCsrf();
      await api.delete(`/api/fishes/${id}`);
      loadAll();
    } catch { alert("Gagal menghapus."); }
  };

  const delRec = async (id) => {
    if (!confirm("Hapus catatan ini?")) return;
    try {
      await ensureCsrf();
      await api.delete(`/api/breeding-records/${id}`);
      setRecords((p) => p.filter((r) => r.id !== id));
    } catch { alert("Gagal menghapus."); }
  };

  const toggleExpand = async (id) => {
    if (expanded === id) { setExpanded(null); setDetail(null); return; }
    setExpanded(id);
    setDetail(null);
    try {
      const res = await api.get(`/api/fishes/${id}`);
      setDetail(res.data.data);
    } catch { setDetail(null); }
  };

  if (!user) {
    return (
      <section className="section breeding-page">
        <div className="container" style={{ textAlign: "center" }}>
          <span className="pill-badge">🧬 Breeding</span>
          <h1 className="page-title" style={{ margin: "16px 0", color: "var(--text)" }}>Silsilah & Catatan Breeding</h1>
          <p className="market-login-hint"><Link to="/login">Masuk</Link> untuk mencatat ikan & silsilahnya.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="section breeding-page">
      <div className="container breeding-container">
        <div className="page-head">
          <span className="pill-badge">🧬 Breeding</span>
          <h1 className="page-title">Silsilah & Catatan Breeding</h1>
          <p className="page-subtitle">Catat ikanmu, induknya, dan riwayat pemijahan untuk ikan kontes.</p>
        </div>

        {/* ===== IKAN SAYA ===== */}
        <div className="bsec-head">
          <h2>Ikan Saya</h2>
          <button className="btn btn-primary" onClick={() => setShowFishForm((v) => !v)}>
            {showFishForm ? "Tutup" : "+ Tambah Ikan"}
          </button>
        </div>

        {showFishForm && (
          <form className="market-form card" onSubmit={submitFish}>
            {fishErr && <div className="auth-error">{fishErr}</div>}
            <div className="mf-grid">
              <div className="mf-field"><label>Nama *</label>
                <input name="name" value={fishForm.name} onChange={onFish} placeholder="mis. Koi Sanke #1" required /></div>
              <div className="mf-field"><label>Kelamin</label>
                <select name="sex" value={fishForm.sex} onChange={onFish}>
                  <option value="unknown">Belum tahu</option>
                  <option value="male">Jantan ♂</option>
                  <option value="female">Betina ♀</option>
                </select></div>
              <div className="mf-field"><label>Spesies</label>
                <select name="fish_species_id" value={fishForm.fish_species_id} onChange={onFish}>
                  <option value="">— Pilih —</option>
                  {species.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select></div>
              <div className="mf-field"><label>Tanggal lahir</label>
                <input name="birth_date" type="date" value={fishForm.birth_date} onChange={onFish} /></div>
              <div className="mf-field"><label>Ayah</label>
                <select name="father_id" value={fishForm.father_id} onChange={onFish}>
                  <option value="">— Tidak diketahui —</option>
                  {fishes.filter((f) => f.sex !== "female").map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select></div>
              <div className="mf-field"><label>Ibu</label>
                <select name="mother_id" value={fishForm.mother_id} onChange={onFish}>
                  <option value="">— Tidak diketahui —</option>
                  {fishes.filter((f) => f.sex !== "male").map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select></div>
              <div className="mf-field"><label>Foto</label>
                <input type="file" accept="image/*" onChange={(e) => setFishImage(e.target.files[0] || null)} /></div>
              <div className="mf-field mf-full"><label>Catatan</label>
                <textarea name="notes" rows="2" value={fishForm.notes} onChange={onFish} placeholder="Corak, prestasi kontes, dll." /></div>
            </div>
            <button className="btn btn-primary" disabled={savingFish}>{savingFish ? "Menyimpan..." : "Simpan Ikan"}</button>
          </form>
        )}

        {loading && <p className="fish-state">Memuat…</p>}
        {!loading && fishes.length === 0 && <p className="fish-state">Belum ada ikan. Tambahkan ikan pertamamu!</p>}

        <div className="fish-cards">
          {fishes.map((f) => (
            <div className="fish-item card" key={f.id}>
              <div className="fish-row" onClick={() => toggleExpand(f.id)}>
                <div className="fish-thumb">
                  {f.image_url ? <img src={f.image_url} alt="" /> : <span>🐟</span>}
                </div>
                <div className="fish-info">
                  <h3>{f.name} <span className={`sex ${sexClass(f.sex)}`}>{sexIcon(f.sex)}</span></h3>
                  <p className="fish-meta">
                    {f.species?.name || "Spesies?"}
                    {f.birth_date ? ` · lahir ${fmt(f.birth_date)}` : ""}
                  </p>
                  <p className="fish-parents">
                    Ayah: <b>{f.father?.name || "—"}</b> · Ibu: <b>{f.mother?.name || "—"}</b> · {f.children_count} anak
                  </p>
                </div>
                <span className="fish-expand">{expanded === f.id ? "▲" : "▼"}</span>
              </div>

              {expanded === f.id && (
                <div className="fish-detail">
                  {!detail && <p className="fish-state">Memuat silsilah…</p>}
                  {detail && (
                    <div className="silsilah">
                      <div className="sil-parents">
                        <div className="sil-node">{detail.fish.father?.name || "Ayah ?"}</div>
                        <div className="sil-node">{detail.fish.mother?.name || "Ibu ?"}</div>
                      </div>
                      <div className="sil-arrow">↓</div>
                      <div className="sil-self">{detail.fish.name} {sexIcon(detail.fish.sex)}</div>
                      {detail.children.length > 0 && (
                        <>
                          <div className="sil-arrow">↓</div>
                          <div className="sil-children">
                            {detail.children.map((c) => (
                              <div className="sil-node child" key={c.id}>{c.name} {sexIcon(c.sex)}</div>
                            ))}
                          </div>
                        </>
                      )}
                      {detail.fish.notes && <p className="fish-notes">{detail.fish.notes}</p>}
                      <button className="care-del" onClick={() => delFish(f.id)}>Hapus ikan</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ===== CATATAN BREEDING ===== */}
        <div className="bsec-head" style={{ marginTop: 40 }}>
          <h2>Catatan Pemijahan</h2>
          <button className="btn btn-outline" onClick={() => setShowRecForm((v) => !v)}>
            {showRecForm ? "Tutup" : "+ Catatan"}
          </button>
        </div>

        {showRecForm && (
          <form className="market-form card" onSubmit={submitRec}>
            {recErr && <div className="auth-error">{recErr}</div>}
            <div className="mf-grid">
              <div className="mf-field"><label>Ayah (jantan)</label>
                <select name="father_id" value={recForm.father_id} onChange={onRec}>
                  <option value="">—</option>
                  {fishes.filter((f) => f.sex !== "female").map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select></div>
              <div className="mf-field"><label>Ibu (betina)</label>
                <select name="mother_id" value={recForm.mother_id} onChange={onRec}>
                  <option value="">—</option>
                  {fishes.filter((f) => f.sex !== "male").map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select></div>
              <div className="mf-field"><label>Tanggal pemijahan *</label>
                <input name="spawn_date" type="date" value={recForm.spawn_date} onChange={onRec} required /></div>
              <div className="mf-field"><label>Jumlah anakan</label>
                <input name="offspring_count" type="number" min="0" value={recForm.offspring_count} onChange={onRec} placeholder="mis. 150" /></div>
              <div className="mf-field mf-full"><label>Catatan</label>
                <textarea name="notes" rows="2" value={recForm.notes} onChange={onRec} /></div>
            </div>
            <button className="btn btn-primary">Simpan Catatan</button>
          </form>
        )}

        {!loading && records.length === 0 && <p className="fish-state">Belum ada catatan pemijahan.</p>}

        <div className="rec-list">
          {records.map((r) => (
            <div className="rec-item card" key={r.id}>
              <div>
                <p className="rec-pair">
                  {r.father?.name || "?"} <span className="sex sex-male">♂</span> × {r.mother?.name || "?"} <span className="sex sex-female">♀</span>
                </p>
                <p className="rec-meta">
                  {fmt(r.spawn_date)}{r.offspring_count != null ? ` · ${r.offspring_count} anakan` : ""}
                </p>
                {r.notes && <p className="fish-notes">{r.notes}</p>}
              </div>
              <button className="care-del" onClick={() => delRec(r.id)}>Hapus</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

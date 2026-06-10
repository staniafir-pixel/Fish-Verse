import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { ensureCsrf } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Marketplace.css";

const rupiah = (n) =>
  "Rp " + Number(n).toLocaleString("id-ID", { maximumFractionDigits: 0 });

const emptyForm = {
  title: "",
  fish_species_id: "",
  price: "",
  stock: 1,
  location: "",
  description: "",
};

export default function Marketplace() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [species, setSpecies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const loadListings = () => {
    setLoading(true);
    api
      .get("/api/listings")
      .then((res) => setListings(res.data.data || []))
      .catch(() => setError("Gagal memuat listing. Pastikan server Laravel jalan."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadListings();
    api.get("/api/fish-species").then((res) => setSpecies(res.data.data || [])).catch(() => {});
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await ensureCsrf();
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("price", form.price);
      fd.append("stock", form.stock);
      if (form.location) fd.append("location", form.location);
      if (form.description) fd.append("description", form.description);
      if (form.fish_species_id) fd.append("fish_species_id", form.fish_species_id);
      files.forEach((f) => fd.append("images[]", f));

      await api.post("/api/listings", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setForm(emptyForm);
      setFiles([]);
      setShowForm(false);
      loadListings();
    } catch (err) {
      const errs = err?.response?.data?.errors;
      setFormError(
        errs ? Object.values(errs).flat().join(" ") : "Gagal memasang jualan."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus listing ini?")) return;
    try {
      await ensureCsrf();
      await api.delete(`/api/listings/${id}`);
      setListings((prev) => prev.filter((l) => l.id !== id));
    } catch {
      alert("Gagal menghapus.");
    }
  };

  return (
    <section className="section market-page">
      <div className="container">
        <div className="page-head">
          <span className="pill-badge">🛒 Marketplace</span>
          <h1 className="page-title">Jual Beli Ikan</h1>
          <p className="page-subtitle">
            Pasang dan temukan ikan dari komunitas Aquavi.
          </p>
        </div>

        <div className="market-actions">
          {user ? (
            <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
              {showForm ? "Tutup Form" : "+ Pasang Jualan"}
            </button>
          ) : (
            <p className="market-login-hint">
              <Link to="/login">Masuk</Link> untuk memasang jualan.
            </p>
          )}
        </div>

        {showForm && user && (
          <form className="market-form card" onSubmit={handleSubmit}>
            {formError && <div className="auth-error">{formError}</div>}
            <div className="mf-grid">
              <div className="mf-field">
                <label>Judul *</label>
                <input name="title" value={form.title} onChange={onChange}
                  placeholder="mis. Clownfish Pair Sehat" required />
              </div>
              <div className="mf-field">
                <label>Spesies (opsional)</label>
                <select name="fish_species_id" value={form.fish_species_id} onChange={onChange}>
                  <option value="">— Pilih spesies —</option>
                  {species.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div className="mf-field">
                <label>Harga (Rp) *</label>
                <input name="price" type="number" min="0" value={form.price}
                  onChange={onChange} placeholder="180000" required />
              </div>
              <div className="mf-field">
                <label>Stok *</label>
                <input name="stock" type="number" min="1" value={form.stock}
                  onChange={onChange} required />
              </div>
              <div className="mf-field">
                <label>Lokasi</label>
                <input name="location" value={form.location} onChange={onChange}
                  placeholder="Jakarta" />
              </div>
              <div className="mf-field">
                <label>Foto (maks 5)</label>
                <input type="file" accept="image/*" multiple
                  onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 5))} />
              </div>
              <div className="mf-field mf-full">
                <label>Deskripsi</label>
                <textarea name="description" rows="3" value={form.description}
                  onChange={onChange} placeholder="Kondisi ikan, ukuran, dll." />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Mengunggah..." : "Pasang Jualan"}
            </button>
          </form>
        )}

        {loading && <p className="fish-state">Memuat listing…</p>}
        {error && <p className="fish-state error">{error}</p>}
        {!loading && !error && listings.length === 0 && (
          <p className="fish-state">Belum ada listing. Jadilah yang pertama!</p>
        )}

        <div className="market-grid">
          {listings.map((l) => (
            <article className="market-card card" key={l.id}>
              <div className="market-img">
                {l.images?.length ? (
                  <img src={l.images[0]} alt={l.title} />
                ) : (
                  <span className="market-emoji">🐠</span>
                )}
              </div>
              <div className="market-body">
                <h3 className="market-name">{l.title}</h3>
                <p className="market-seller">
                  oleh <span>{l.seller?.name}</span>
                  {l.location ? ` · ${l.location}` : ""}
                </p>
                <div className="market-info">
                  <span className="market-price">{rupiah(l.price)}</span>
                  <span className="stock-badge">Stok: {l.stock}</span>
                </div>
                {l.description && <p className="market-desc">{l.description}</p>}
                {l.is_owner && (
                  <button className="market-delete" onClick={() => handleDelete(l.id)}>
                    Hapus
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

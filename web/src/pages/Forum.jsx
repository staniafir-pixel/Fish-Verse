import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { ensureCsrf } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./Forum.css";

const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";

const emptyForm = { title: "", category: "", body: "" };

export default function Forum() {
  const { user } = useAuth();
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [openId, setOpenId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [replyBusy, setReplyBusy] = useState(false);

  const loadThreads = () => {
    setLoading(true);
    api
      .get("/api/forum-threads")
      .then((res) => setThreads(res.data.data || []))
      .catch(() => setError("Gagal memuat forum. Pastikan server Laravel jalan."))
      .finally(() => setLoading(false));
  };

  useEffect(loadThreads, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submitThread = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await ensureCsrf();
      const fd = new FormData();
      fd.append("title", form.title);
      fd.append("body", form.body);
      if (form.category) fd.append("category", form.category);
      files.forEach((f) => fd.append("images[]", f));
      await api.post("/api/forum-threads", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setForm(emptyForm);
      setFiles([]);
      setShowForm(false);
      loadThreads();
    } catch (err) {
      console.error("Forum submit error:", err?.response || err);
      const errs = err?.response?.data?.errors;
      const status = err?.response?.status;
      const msg = err?.response?.data?.message;
      setFormError(
        errs
          ? Object.values(errs).flat().join(" ")
          : msg
            ? `${msg} (HTTP ${status})`
            : status
              ? `Gagal — HTTP ${status}.`
              : "Tidak ada respons dari server. Cek server Laravel di :8000 / CORS."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toggleThread = async (id) => {
    if (openId === id) {
      setOpenId(null);
      setDetail(null);
      return;
    }
    setOpenId(id);
    setDetail(null);
    setDetailLoading(true);
    try {
      const res = await api.get(`/api/forum-threads/${id}`);
      setDetail(res.data.data);
    } catch {
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const submitReply = async (e) => {
    e.preventDefault();
    if (!replyBody.trim()) return;
    setReplyBusy(true);
    try {
      await ensureCsrf();
      await api.post(`/api/forum-threads/${openId}/replies`, { body: replyBody });
      setReplyBody("");
      const res = await api.get(`/api/forum-threads/${openId}`);
      setDetail(res.data.data);
      loadThreads(); // perbarui jumlah balasan
    } catch {
      alert("Gagal mengirim balasan.");
    } finally {
      setReplyBusy(false);
    }
  };

  return (
    <section className="section forum-page">
      <div className="container">
        <div className="page-head">
          <span className="pill-badge">💬 Komunitas</span>
          <h1 className="page-title">Forum Konsultasi Penyakit Ikan</h1>
          <p className="page-subtitle">Tanya, berbagi, dan bantu sesama pecinta ikan.</p>
        </div>

        <div className="market-actions">
          {user ? (
            <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
              {showForm ? "Tutup Form" : "+ Buat Pertanyaan"}
            </button>
          ) : (
            <p className="market-login-hint">
              <Link to="/login">Masuk</Link> untuk membuat pertanyaan atau membalas.
            </p>
          )}
        </div>

        {showForm && user && (
          <form className="market-form card" onSubmit={submitThread}>
            {formError && <div className="auth-error">{formError}</div>}
            <div className="mf-grid">
              <div className="mf-field">
                <label>Judul *</label>
                <input name="title" value={form.title} onChange={onChange}
                  placeholder="mis. Ikan koi saya kenapa diam di dasar?" required />
              </div>
              <div className="mf-field">
                <label>Kategori</label>
                <input name="category" value={form.category} onChange={onChange}
                  placeholder="mis. Penyakit / Koi / Reef" />
              </div>
              <div className="mf-field mf-full">
                <label>Pertanyaan *</label>
                <textarea name="body" rows="4" value={form.body} onChange={onChange}
                  placeholder="Jelaskan kondisi & gejalanya..." required />
              </div>
              <div className="mf-field mf-full">
                <label>Foto gejala (maks 5)</label>
                <input type="file" accept="image/*" multiple
                  onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 5))} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Mengirim..." : "Kirim Pertanyaan"}
            </button>
          </form>
        )}

        {loading && <p className="fish-state">Memuat forum…</p>}
        {error && <p className="fish-state error">{error}</p>}
        {!loading && !error && threads.length === 0 && (
          <p className="fish-state">Belum ada diskusi. Mulai pertanyaan pertama!</p>
        )}

        <div className="thread-list">
          {threads.map((t) => (
            <article className="thread card" key={t.id}>
              <div className="thread-top" onClick={() => toggleThread(t.id)}>
                <div>
                  <h3 className="thread-title">{t.title}</h3>
                  <p className="thread-meta">
                    oleh <span>{t.author?.name}</span> · {fmt(t.created_at)}
                    {t.category ? <span className="thread-tag">{t.category}</span> : null}
                  </p>
                </div>
                <div className="thread-stats">
                  <span>💬 {t.replies_count ?? 0}</span>
                  <span>👁 {t.views ?? 0}</span>
                </div>
              </div>

              {openId === t.id && (
                <div className="thread-detail">
                  {detailLoading && <p className="fish-state">Memuat diskusi…</p>}
                  {detail && (
                    <>
                      <p className="thread-body">{detail.body}</p>
                      {detail.images?.length > 0 && (
                        <div className="thread-images">
                          {detail.images.map((src, i) => (
                            <img key={i} src={src} alt="gejala" />
                          ))}
                        </div>
                      )}

                      <div className="replies">
                        <h4 className="replies-title">{detail.replies?.length || 0} Balasan</h4>
                        {detail.replies?.map((r) => (
                          <div className="reply" key={r.id}>
                            <div className="reply-avatar">{r.author?.name?.[0] || "?"}</div>
                            <div className="reply-body">
                              <p className="reply-author">
                                {r.author?.name} <span>· {fmt(r.created_at)}</span>
                              </p>
                              <p>{r.body}</p>
                              {r.images?.length > 0 && (
                                <div className="thread-images">
                                  {r.images.map((src, i) => (
                                    <img key={i} src={src} alt="lampiran" />
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                        {detail.replies?.length === 0 && (
                          <p className="fish-state">Belum ada balasan.</p>
                        )}
                      </div>

                      {user ? (
                        <form className="reply-form" onSubmit={submitReply}>
                          <textarea
                            rows="2"
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            placeholder="Tulis balasan..."
                            required
                          />
                          <button className="btn btn-primary" disabled={replyBusy}>
                            {replyBusy ? "..." : "Balas"}
                          </button>
                        </form>
                      ) : (
                        <p className="market-login-hint">
                          <Link to="/login">Masuk</Link> untuk membalas.
                        </p>
                      )}
                    </>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { ensureCsrf } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import "./Social.css";

const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";

const fmtWeight = (g) =>
  g == null ? null : g >= 1000 ? `${(g / 1000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg` : `${g} g`;

const emptyCatch = { length_cm: "", weight_g: "", species_name: "", catch_location: "", caught_at: "" };

export default function Social() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [caption, setCaption] = useState("");
  const [files, setFiles] = useState([]);
  const [showCatch, setShowCatch] = useState(false);
  const [cat, setCat] = useState(emptyCatch);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");

  const [commentDrafts, setCommentDrafts] = useState({});

  const load = () => {
    setLoading(true);
    api
      .get("/api/posts")
      .then((res) => setPosts(res.data.data || []))
      .catch(() => setError("Gagal memuat feed. Pastikan server Laravel jalan."))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const onCat = (e) => setCat({ ...cat, [e.target.name]: e.target.value });

  const submitPost = async (e) => {
    e.preventDefault();
    if (!caption.trim() && files.length === 0) return;
    setPostError("");
    setPosting(true);
    try {
      await ensureCsrf();
      const fd = new FormData();
      if (caption) fd.append("caption", caption);
      Object.entries(cat).forEach(([k, v]) => {
        if (v !== "" && v != null) fd.append(k, v);
      });
      files.forEach((f) => fd.append("images[]", f));
      await api.post("/api/posts", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setCaption("");
      setFiles([]);
      setCat(emptyCatch);
      setShowCatch(false);
      load();
    } catch (err) {
      const msg = err?.response?.data?.message;
      const status = err?.response?.status;
      setPostError(msg ? `${msg} (HTTP ${status})` : status ? `Gagal — HTTP ${status}.` : "Tidak ada respons dari server.");
    } finally {
      setPosting(false);
    }
  };

  const toggleLike = async (post) => {
    if (!user) return;
    try {
      await ensureCsrf();
      const { data } = await api.post(`/api/posts/${post.id}/like`);
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, liked_by_me: data.liked, likes_count: data.likes_count } : p))
      );
    } catch {
      /* ignore */
    }
  };

  const submitComment = async (post) => {
    const body = (commentDrafts[post.id] || "").trim();
    if (!body) return;
    try {
      await ensureCsrf();
      const { data } = await api.post(`/api/posts/${post.id}/comments`, { body });
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? { ...p, comments: [...(p.comments || []), data.data], comments_count: (p.comments_count || 0) + 1 }
            : p
        )
      );
      setCommentDrafts((d) => ({ ...d, [post.id]: "" }));
    } catch {
      alert("Gagal mengirim komentar.");
    }
  };

  const removePost = async (id) => {
    if (!confirm("Hapus postingan ini?")) return;
    try {
      await ensureCsrf();
      await api.delete(`/api/posts/${id}`);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      alert("Gagal menghapus.");
    }
  };

  const catchBadges = (p) => {
    const items = [];
    if (p.length_cm != null) items.push(`📏 ${p.length_cm} cm`);
    if (p.weight_g != null) items.push(`⚖️ ${fmtWeight(p.weight_g)}`);
    if (p.species_name) items.push(`🐟 ${p.species_name}`);
    if (p.catch_location) items.push(`📍 ${p.catch_location}`);
    if (p.caught_at) items.push(`📅 ${fmt(p.caught_at)}`);
    return items;
  };

  return (
    <section className="section social-page">
      <div className="container social-container">
        <div className="page-head">
          <span className="pill-badge">📸 Sosial</span>
          <h1 className="page-title">Sosmed Khusus Ikan</h1>
          <p className="page-subtitle">Bagikan tangkapan & koleksi ikanmu — data tangkapan masuk leaderboard bulanan.</p>
        </div>

        {user ? (
          <form className="post-composer card" onSubmit={submitPost}>
            {postError && <div className="auth-error">{postError}</div>}
            <textarea
              rows="3"
              placeholder={`Apa kabar ikanmu hari ini, ${user.name?.split(" ")[0]}?`}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
            />

            <button type="button" className="catch-toggle" onClick={() => setShowCatch((v) => !v)}>
              {showCatch ? "− Sembunyikan data tangkapan" : "🎣 Tambah data tangkapan (untuk leaderboard)"}
            </button>

            {showCatch && (
              <div className="catch-grid">
                <div className="mf-field">
                  <label>Panjang (cm)</label>
                  <input name="length_cm" type="number" step="0.1" min="0" value={cat.length_cm} onChange={onCat} placeholder="mis. 65" />
                </div>
                <div className="mf-field">
                  <label>Berat (gram)</label>
                  <input name="weight_g" type="number" min="0" value={cat.weight_g} onChange={onCat} placeholder="mis. 3500" />
                </div>
                <div className="mf-field">
                  <label>Jenis ikan</label>
                  <input name="species_name" value={cat.species_name} onChange={onCat} placeholder="mis. Kakap" />
                </div>
                <div className="mf-field">
                  <label>Lokasi tangkap</label>
                  <input name="catch_location" value={cat.catch_location} onChange={onCat} placeholder="mis. Pantai Selatan" />
                </div>
                <div className="mf-field">
                  <label>Tanggal tangkap</label>
                  <input name="caught_at" type="date" value={cat.caught_at} onChange={onCat} />
                </div>
              </div>
            )}

            <div className="composer-actions">
              <label className="composer-file">
                📷 Foto
                <input type="file" accept="image/*" multiple hidden
                  onChange={(e) => setFiles(Array.from(e.target.files).slice(0, 5))} />
              </label>
              {files.length > 0 && <span className="composer-count">{files.length} foto dipilih</span>}
              <button className="btn btn-primary" disabled={posting}>
                {posting ? "Mengunggah..." : "Posting"}
              </button>
            </div>
          </form>
        ) : (
          <p className="market-login-hint" style={{ textAlign: "center", marginBottom: 24 }}>
            <Link to="/login">Masuk</Link> untuk membuat postingan.
          </p>
        )}

        {loading && <p className="fish-state">Memuat feed…</p>}
        {error && <p className="fish-state error">{error}</p>}
        {!loading && !error && posts.length === 0 && (
          <p className="fish-state">Belum ada postingan. Jadilah yang pertama!</p>
        )}

        <div className="feed">
          {posts.map((p) => (
            <article className="post card" key={p.id}>
              <header className="post-head">
                <Link to={`/u/${p.author?.id}`} className="post-author-link">
                  <Avatar url={p.author?.avatar_url} name={p.author?.name} size={40} />
                  <div>
                    <p className="post-author">{p.author?.name}</p>
                    <p className="post-time">{fmt(p.created_at)}</p>
                  </div>
                </Link>
                {p.is_owner && (
                  <button className="post-del" onClick={() => removePost(p.id)} title="Hapus">✕</button>
                )}
              </header>

              {p.caption && <p className="post-caption">{p.caption}</p>}

              {catchBadges(p).length > 0 && (
                <div className="catch-badges">
                  {catchBadges(p).map((b, i) => (
                    <span className="catch-badge" key={i}>{b}</span>
                  ))}
                </div>
              )}

              {p.images?.length > 0 && (
                <div className={`post-images count-${Math.min(p.images.length, 4)}`}>
                  {p.images.map((src, i) => (
                    <img key={i} src={src} alt="postingan" />
                  ))}
                </div>
              )}

              <div className="post-actions">
                <button
                  className={`like-btn ${p.liked_by_me ? "liked" : ""}`}
                  onClick={() => toggleLike(p)}
                  disabled={!user}
                  title={user ? "Suka" : "Masuk untuk menyukai"}
                >
                  {p.liked_by_me ? "❤️" : "🤍"} {p.likes_count}
                </button>
                <span className="comment-count">💬 {p.comments_count}</span>
              </div>

              <div className="comments-block">
                {p.comments?.map((c) => (
                  <div className="comment" key={c.id}>
                    <span className="comment-author">{c.author?.name}</span> {c.body}
                  </div>
                ))}

                {user && (
                  <div className="comment-input">
                    <input
                      placeholder="Tulis komentar..."
                      value={commentDrafts[p.id] || ""}
                      onChange={(e) => setCommentDrafts((d) => ({ ...d, [p.id]: e.target.value }))}
                      onKeyDown={(e) => e.key === "Enter" && submitComment(p)}
                    />
                    <button onClick={() => submitComment(p)}>Kirim</button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

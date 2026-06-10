import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import api, { ensureCsrf } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import "./Social.css";

const fmt = (iso) =>
  iso ? new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "";

const fmtWeight = (g) =>
  g == null ? null : g >= 1000 ? `${(g / 1000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg` : `${g} g`;

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comment, setComment] = useState("");

  const load = () => {
    setLoading(true);
    api
      .get(`/api/posts/${id}`)
      .then((res) => setP(res.data.data))
      .catch(() => setError("Postingan tidak ditemukan."))
      .finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const toggleLike = async () => {
    if (!user || !p) return;
    try {
      await ensureCsrf();
      const { data } = await api.post(`/api/posts/${p.id}/like`);
      setP({ ...p, liked_by_me: data.liked, likes_count: data.likes_count });
    } catch { /* ignore */ }
  };

  const submitComment = async () => {
    if (!comment.trim()) return;
    try {
      await ensureCsrf();
      const { data } = await api.post(`/api/posts/${p.id}/comments`, { body: comment });
      setP({ ...p, comments: [...(p.comments || []), data.data], comments_count: (p.comments_count || 0) + 1 });
      setComment("");
    } catch {
      alert("Gagal mengirim komentar.");
    }
  };

  const badges = () => {
    if (!p) return [];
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
        <p style={{ marginBottom: 18 }}>
          <button
            onClick={() => navigate(-1)}
            className="market-login-hint"
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "var(--cyan-bright)", fontSize: "0.9rem" }}
          >
            ← Kembali
          </button>
        </p>

        {loading && <p className="fish-state">Memuat postingan…</p>}
        {error && <p className="fish-state error">{error}</p>}

        {p && (
          <article className="post card">
            <header className="post-head">
              <Link to={`/u/${p.author?.id}`} className="post-author-link">
                <Avatar url={p.author?.avatar_url} name={p.author?.name} size={40} />
                <div>
                  <p className="post-author">{p.author?.name}</p>
                  <p className="post-time">{fmt(p.created_at)}</p>
                </div>
              </Link>
            </header>

            {p.caption && <p className="post-caption">{p.caption}</p>}

            {badges().length > 0 && (
              <div className="catch-badges">
                {badges().map((b, i) => (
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
                onClick={toggleLike}
                disabled={!user}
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
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && submitComment()}
                  />
                  <button onClick={submitComment}>Kirim</button>
                </div>
              )}
            </div>
          </article>
        )}
      </div>
    </section>
  );
}

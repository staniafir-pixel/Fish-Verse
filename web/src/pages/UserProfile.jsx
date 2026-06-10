import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { ensureCsrf } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import "./UserProfile.css";

const fmtWeight = (g) =>
  g == null ? "-" : g >= 1000 ? `${(g / 1000).toLocaleString("id-ID", { maximumFractionDigits: 2 })} kg` : `${g} g`;

export default function UserProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [trophy, setTrophy] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [followBusy, setFollowBusy] = useState(false);

  const [listType, setListType] = useState(null); // 'followers' | 'following'
  const [listUsers, setListUsers] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  const openList = (type) => {
    setListType(type);
    setListUsers([]);
    setListLoading(true);
    api
      .get(`/api/profile/${id}/${type}`)
      .then((res) => setListUsers(res.data.data || []))
      .catch(() => setListUsers([]))
      .finally(() => setListLoading(false));
  };

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([
      api.get(`/api/profile/${id}`),
      api.get(`/api/trophy-room`, { params: { user_id: id } }),
      api.get(`/api/posts`, { params: { user_id: id } }),
    ])
      .then(([pr, tr, po]) => {
        setProfile(pr.data.data);
        setTrophy(tr.data.data);
        setPosts(po.data.data || []);
      })
      .catch(() => setError("Profil tidak ditemukan."))
      .finally(() => setLoading(false));
  }, [id]);

  const toggleFollow = async () => {
    if (!user || !profile) return;
    setFollowBusy(true);
    try {
      await ensureCsrf();
      const { data } = await api.post(`/api/users/${profile.id}/follow`);
      setProfile({ ...profile, is_following: data.following, followers_count: data.followers_count });
    } catch {
      /* ignore */
    } finally {
      setFollowBusy(false);
    }
  };

  if (loading) return <section className="section profile-page"><p className="fish-state">Memuat profil…</p></section>;
  if (error || !profile)
    return <section className="section profile-page"><p className="fish-state error">{error || "Profil tidak ada."}</p></section>;

  return (
    <section className="section profile-page">
      <div className="container profile-container">
        <header className="profile-header card">
          <Avatar url={profile.avatar_url} name={profile.name} size={96} />
          <div className="profile-meta">
            <h1 className="profile-name">{profile.name}</h1>
            {profile.username && <p className="profile-username">@{profile.username}</p>}
            {profile.country && <p className="profile-country">📍 {profile.country}</p>}
            {profile.bio && <p className="profile-bio">{profile.bio}</p>}

            <div className="profile-stats">
              <span><b>{profile.posts_count}</b> Postingan</span>
              <button className="stat-btn" onClick={() => openList("followers")}>
                <b>{profile.followers_count}</b> Follower
              </button>
              <button className="stat-btn" onClick={() => openList("following")}>
                <b>{profile.following_count}</b> Mengikuti
              </button>
            </div>
          </div>

          <div className="profile-actions">
            {profile.is_me ? (
              <Link to="/profil" className="btn btn-outline">Edit Profil</Link>
            ) : user ? (
              <button
                className={`btn ${profile.is_following ? "btn-outline" : "btn-primary"}`}
                onClick={toggleFollow}
                disabled={followBusy}
              >
                {profile.is_following ? "Mengikuti ✓" : "+ Follow"}
              </button>
            ) : (
              <Link to="/login" className="btn btn-primary">Follow</Link>
            )}
          </div>
        </header>

        {/* Rekor */}
        {trophy && (trophy.records.heaviest || trophy.records.longest) && (
          <div className="profile-records">
            {trophy.records.heaviest && (
              <Link to={`/post/${trophy.records.heaviest.id}`} className="rec card">
                <span className="rec-label">🏆 Terberat</span>
                <span className="rec-val">{fmtWeight(trophy.records.heaviest.weight_g)}</span>
              </Link>
            )}
            {trophy.records.longest && (
              <Link to={`/post/${trophy.records.longest.id}`} className="rec card">
                <span className="rec-label">📏 Terpanjang</span>
                <span className="rec-val">{trophy.records.longest.length_cm} cm</span>
              </Link>
            )}
          </div>
        )}

        <h3 className="profile-section-title">Postingan</h3>
        {posts.length === 0 ? (
          <p className="fish-state">Belum ada postingan.</p>
        ) : (
          <div className="profile-grid">
            {posts.map((p) => (
              <Link to={`/post/${p.id}`} className="pg-item card" key={p.id}>
                <div className="pg-img">
                  {p.images?.length ? <img src={p.images[0]} alt="" /> : <span>🐟</span>}
                </div>
                {(p.weight_g != null || p.length_cm != null) && (
                  <div className="pg-meta">
                    {p.weight_g != null && <span>⚖️ {fmtWeight(p.weight_g)}</span>}
                    {p.length_cm != null && <span>📏 {p.length_cm} cm</span>}
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>

      {listType && (
        <div className="list-modal-overlay" onClick={() => setListType(null)}>
          <div className="list-modal card" onClick={(e) => e.stopPropagation()}>
            <div className="list-modal-head">
              <h3>{listType === "followers" ? "Follower" : "Mengikuti"}</h3>
              <button className="list-close" onClick={() => setListType(null)}>✕</button>
            </div>
            {listLoading && <p className="fish-state">Memuat…</p>}
            {!listLoading && listUsers.length === 0 && (
              <p className="fish-state">Belum ada.</p>
            )}
            <div className="list-users">
              {listUsers.map((u) => (
                <Link to={`/u/${u.id}`} className="list-user" key={u.id} onClick={() => setListType(null)}>
                  <Avatar url={u.avatar_url} name={u.name} size={42} />
                  <div>
                    <p className="si-name">{u.name}</p>
                    {u.username && <p className="si-username">@{u.username}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

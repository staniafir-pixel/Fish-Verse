import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../lib/api.js";
import Avatar from "../components/Avatar.jsx";
import "./UserSearch.css";

export default function UserSearch() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(true);
      api
        .get("/api/users", { params: { q } })
        .then((res) => setUsers(res.data.data || []))
        .catch(() => setUsers([]))
        .finally(() => setLoading(false));
    }, 250); // debounce
    return () => clearTimeout(t);
  }, [q]);

  return (
    <section className="section search-page">
      <div className="container" style={{ maxWidth: 620 }}>
        <div className="page-head" style={{ textAlign: "center", marginBottom: 24 }}>
          <span className="pill-badge">🔎 Komunitas</span>
          <h1 className="page-title" style={{ fontSize: "clamp(1.8rem,4.5vw,2.6rem)", color: "var(--text)", margin: "14px 0 0" }}>
            Cari Member
          </h1>
        </div>

        <input
          className="search-input"
          type="search"
          autoFocus
          placeholder="Ketik nama atau username..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        {loading && <p className="fish-state">Memuat…</p>}
        {!loading && users.length === 0 && <p className="fish-state">Tidak ada member ditemukan.</p>}

        <div className="search-results">
          {users.map((u) => (
            <Link to={`/u/${u.id}`} className="search-item card" key={u.id}>
              <Avatar url={u.avatar_url} name={u.name} size={46} />
              <div>
                <p className="si-name">{u.name}</p>
                {u.username && <p className="si-username">@{u.username}</p>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

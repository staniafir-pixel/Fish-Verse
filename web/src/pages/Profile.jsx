import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { ensureCsrf } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "../components/Avatar.jsx";
import "./Auth.css";
import "./UserProfile.css";

export default function Profile() {
  const { user, fetchUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", username: "", bio: "", country: "" });
  const [avatar, setAvatar] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        username: user.username || "",
        bio: user.bio || "",
        country: user.country || "",
      });
    }
  }, [user]);

  if (!user) {
    return (
      <section className="section profile-page">
        <div className="container" style={{ textAlign: "center" }}>
          <p className="market-login-hint"><Link to="/login">Masuk</Link> untuk mengedit profil.</p>
        </div>
      </section>
    );
  }

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onAvatar = (e) => {
    const f = e.target.files[0];
    setAvatar(f || null);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setOk("");
    setBusy(true);
    try {
      await ensureCsrf();
      const fd = new FormData();
      fd.append("name", form.name);
      if (form.username) fd.append("username", form.username);
      if (form.bio) fd.append("bio", form.bio);
      if (form.country) fd.append("country", form.country);
      if (avatar) fd.append("avatar", avatar);
      await api.post("/api/profile", fd, { headers: { "Content-Type": "multipart/form-data" } });
      await fetchUser();
      setOk("Profil tersimpan!");
      setTimeout(() => navigate(`/u/${user.id}`), 700);
    } catch (err) {
      const errs = err?.response?.data?.errors;
      setError(errs ? Object.values(errs).flat().join(" ") : "Gagal menyimpan profil.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section profile-page">
      <div className="container" style={{ maxWidth: 560 }}>
        <p style={{ marginBottom: 14 }}>
          <button
            onClick={() => navigate(-1)}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "var(--cyan-bright)", fontSize: "0.9rem" }}
          >
            ← Kembali
          </button>
        </p>
        <div className="auth-head" style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: "1.8rem" }}>Edit Profil</h1>
          <p style={{ color: "var(--text-muted)" }}>Perbarui info akunmu.</p>
        </div>

        <form className="card" style={{ padding: 28 }} onSubmit={submit}>
          {error && <div className="auth-error" style={{ marginBottom: 16 }}>{error}</div>}
          {ok && <div className="auth-error" style={{ marginBottom: 16, background: "rgba(29,158,117,0.15)", borderColor: "rgba(29,158,117,0.4)", color: "#7ee0c0" }}>{ok}</div>}

          <div className="edit-avatar-row">
            <Avatar url={preview || user.avatar_url} name={form.name} size={80} />
            <label className="composer-file">
              Ganti Foto
              <input type="file" accept="image/*" hidden onChange={onAvatar} />
            </label>
          </div>

          <div className="auth-field"><label>Nama</label>
            <input name="name" value={form.name} onChange={onChange} required /></div>
          <div className="auth-field"><label>Username *</label>
            <input name="username" value={form.username} onChange={onChange} placeholder="huruf, angka, _ atau - (unik)" required /></div>
          <div className="auth-field"><label>Lokasi</label>
            <input name="country" value={form.country} onChange={onChange} placeholder="mis. Jakarta, Indonesia" /></div>
          <div className="auth-field"><label>Bio</label>
            <textarea name="bio" rows="3" value={form.bio} onChange={onChange}
              placeholder="Ceritakan tentang hobi ikanmu..."
              style={{ padding: "13px 16px", borderRadius: 12, border: "1px solid var(--border)", background: "rgba(7,17,31,0.6)", color: "var(--text)", fontFamily: "var(--font-body)", resize: "vertical" }} /></div>

          <button className="btn btn-primary" disabled={busy} style={{ width: "100%", marginTop: 8, justifyContent: "center" }}>
            {busy ? "Menyimpan..." : "Simpan Profil"}
          </button>
        </form>
      </div>
    </section>
  );
}

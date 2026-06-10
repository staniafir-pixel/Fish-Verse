import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form);
      navigate("/");
    } catch (err) {
      const errors = err?.response?.data?.errors;
      setError(
        errors
          ? Object.values(errors).flat().join(" ")
          : err?.response?.data?.message || "Gagal mendaftar. Coba lagi."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card card" onSubmit={handleSubmit}>
        <div className="auth-head">
          <h1>Daftar</h1>
          <p>Bergabung dengan komunitas akuarium Aquavi</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

        <div className="auth-field">
          <label htmlFor="name">Nama Lengkap</label>
          <input id="name" name="name" type="text" value={form.name}
            onChange={onChange} placeholder="Nama kamu" required />
        </div>

        <div className="auth-field">
          <label htmlFor="username">Username</label>
          <input id="username" name="username" type="text" value={form.username}
            onChange={onChange} placeholder="huruf, angka, _ atau - (unik)" required />
        </div>

        <div className="auth-field">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" value={form.email}
            onChange={onChange} placeholder="kamu@email.com" required />
        </div>

        <div className="auth-field">
          <label htmlFor="password">Kata Sandi</label>
          <input id="password" name="password" type="password" value={form.password}
            onChange={onChange} placeholder="••••••••" required />
        </div>

        <div className="auth-field">
          <label htmlFor="password_confirmation">Konfirmasi Kata Sandi</label>
          <input id="password_confirmation" name="password_confirmation" type="password"
            value={form.password_confirmation} onChange={onChange} placeholder="••••••••" required />
        </div>

        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Memproses..." : "Daftar"}
        </button>

        <p className="auth-alt">
          Sudah punya akun? <Link to="/login">Masuk di sini</Link>
        </p>
      </form>
    </div>
  );
}

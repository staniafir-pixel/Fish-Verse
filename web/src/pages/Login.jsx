import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Auth.css";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Gagal masuk. Periksa email & kata sandi."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card card" onSubmit={handleSubmit}>
        <div className="auth-head">
          <h1>Masuk</h1>
          <p>Selamat datang kembali di Aquavi 🐟</p>
        </div>

        {error && <div className="auth-error">{error}</div>}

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

        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Memproses..." : "Masuk"}
        </button>

        <p className="auth-alt">
          Belum punya akun? <Link to="/register">Daftar di sini</Link>
        </p>
      </form>
    </div>
  );
}

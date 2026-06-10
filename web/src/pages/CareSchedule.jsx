import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { ensureCsrf } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import "./CareSchedule.css";

const typeLabels = {
  ganti_air: "💧 Ganti Air",
  pakan: "🍤 Pakan",
  cek_parameter: "🧪 Cek Parameter",
  bersih_filter: "🧽 Bersih Filter",
  lainnya: "📌 Lainnya",
};
const freqLabels = { harian: "Harian", mingguan: "Mingguan", bulanan: "Bulanan", custom: "Custom" };

const today = () => new Date().toISOString().slice(0, 10);
const fmt = (d) => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");

// Sudah dilakukan untuk periode ini = tenggat berikutnya masih di masa depan
const isChecked = (it) => it.next_due_at && it.next_due_at > today();
const isOverdue = (it) => it.next_due_at && it.next_due_at < today();

const emptyForm = { title: "", care_type: "ganti_air", frequency: "mingguan", interval_days: 3, next_due_at: today(), notes: "" };

export default function CareSchedule() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [notifPerm, setNotifPerm] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "unsupported"
  );

  const load = () => {
    setLoading(true);
    api
      .get("/api/care-schedules")
      .then((res) => setItems(res.data.data || []))
      .catch(() => setError("Gagal memuat jadwal."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
    else setLoading(false);
  }, [user]);

  // Notifikasi browser saat ada yang perlu dilakukan
  useEffect(() => {
    if (loading || !items.length) return;
    const due = items.filter((i) => !isChecked(i)).length;
    if (due > 0 && typeof Notification !== "undefined" && Notification.permission === "granted") {
      new Notification("Aquavi — Pengingat Perawatan 🐟", {
        body: `Ada ${due} perawatan yang perlu kamu lakukan hari ini.`,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  const enableNotif = async () => {
    if (typeof Notification === "undefined") return;
    setNotifPerm(await Notification.requestPermission());
  };

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    setBusy(true);
    try {
      await ensureCsrf();
      await api.post("/api/care-schedules", form);
      setForm(emptyForm);
      setShowForm(false);
      load();
    } catch (err) {
      const errs = err?.response?.data?.errors;
      setFormError(errs ? Object.values(errs).flat().join(" ") : "Gagal menyimpan jadwal.");
    } finally {
      setBusy(false);
    }
  };

  const markDone = async (it) => {
    if (isChecked(it)) return; // sudah dilakukan periode ini
    try {
      await ensureCsrf();
      const { data } = await api.post(`/api/care-schedules/${it.id}/done`);
      // perbarui item ini dengan tenggat baru (checkbox jadi tercentang)
      setItems((prev) => prev.map((x) => (x.id === it.id ? data.data : x)));
    } catch {
      alert("Gagal menandai selesai.");
    }
  };

  const remove = async (id) => {
    if (!confirm("Hapus jadwal ini?")) return;
    try {
      await ensureCsrf();
      await api.delete(`/api/care-schedules/${id}`);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch {
      alert("Gagal menghapus.");
    }
  };

  if (!user) {
    return (
      <section className="section care-page">
        <div className="container" style={{ textAlign: "center" }}>
          <span className="pill-badge">🗓️ Perawatan</span>
          <h1 className="page-title" style={{ margin: "16px 0", color: "var(--text)" }}>Jadwal & Pengingat</h1>
          <p className="market-login-hint"><Link to="/login">Masuk</Link> untuk mengatur jadwal perawatan ikanmu.</p>
        </div>
      </section>
    );
  }

  const dueCount = items.filter((i) => !isChecked(i)).length;

  return (
    <section className="section care-page">
      <div className="container care-container">
        <div className="page-head">
          <span className="pill-badge">🗓️ Perawatan</span>
          <h1 className="page-title">Jadwal & Pengingat Perawatan</h1>
          <p className="page-subtitle">Atur ganti air, pakan, dan perawatan akuarium agar tak terlewat.</p>
        </div>

        {!loading && items.length > 0 && (
          <div className={`care-banner ${dueCount > 0 ? "alert" : "ok"}`}>
            {dueCount > 0
              ? `⏰ Ada ${dueCount} perawatan yang perlu dilakukan. Centang kalau sudah!`
              : "✓ Semua perawatan sudah dilakukan untuk periode ini. Mantap!"}
            {notifPerm !== "granted" && notifPerm !== "unsupported" && (
              <button className="notif-btn" onClick={enableNotif}>🔔 Aktifkan notifikasi</button>
            )}
          </div>
        )}

        <div className="market-actions">
          <button className="btn btn-primary" onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Tutup Form" : "+ Tambah Jadwal"}
          </button>
        </div>

        {showForm && (
          <form className="market-form card" onSubmit={submit}>
            {formError && <div className="auth-error">{formError}</div>}
            <div className="mf-grid">
              <div className="mf-field">
                <label>Judul *</label>
                <input name="title" value={form.title} onChange={onChange} placeholder="mis. Ganti air akuarium betta" required />
              </div>
              <div className="mf-field">
                <label>Jenis</label>
                <select name="care_type" value={form.care_type} onChange={onChange}>
                  {Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="mf-field">
                <label>Frekuensi</label>
                <select name="frequency" value={form.frequency} onChange={onChange}>
                  {Object.entries(freqLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              {form.frequency === "custom" && (
                <div className="mf-field">
                  <label>Setiap berapa hari?</label>
                  <input name="interval_days" type="number" min="1" value={form.interval_days} onChange={onChange} />
                </div>
              )}
              <div className="mf-field">
                <label>Jatuh tempo pertama *</label>
                <input name="next_due_at" type="date" value={form.next_due_at} onChange={onChange} required />
              </div>
              <div className="mf-field mf-full">
                <label>Catatan</label>
                <textarea name="notes" rows="2" value={form.notes} onChange={onChange} placeholder="Opsional" />
              </div>
            </div>
            <button className="btn btn-primary" disabled={busy}>{busy ? "Menyimpan..." : "Simpan Jadwal"}</button>
          </form>
        )}

        {loading && <p className="fish-state">Memuat jadwal…</p>}
        {error && <p className="fish-state error">{error}</p>}
        {!loading && !error && items.length === 0 && (
          <p className="fish-state">Belum ada jadwal. Tambahkan pengingat pertamamu!</p>
        )}

        <div className="care-list">
          {items.map((it) => {
            const checked = isChecked(it);
            const overdue = isOverdue(it);
            const dueLabel = checked ? "Berikutnya: " : overdue ? "Telat: " : "Hari ini · jatuh tempo ";
            return (
              <div className={`care-card card ${overdue ? "overdue" : ""} ${checked ? "is-done" : ""}`} key={it.id}>
                <button
                  className={`care-check ${checked ? "checked" : ""}`}
                  onClick={() => markDone(it)}
                  disabled={checked}
                  title={checked ? "Sudah dilakukan periode ini" : "Tandai sudah dilakukan"}
                  aria-label="Tandai selesai"
                >
                  {checked ? "✓" : ""}
                </button>

                <div className="care-main">
                  <div className="care-type-badge">{typeLabels[it.care_type] || it.care_type}</div>
                  <div>
                    <h3 className="care-title">{it.title}</h3>
                    <p className="care-sub">
                      {freqLabels[it.frequency]} ·{" "}
                      <span className={checked ? "due-ok" : overdue ? "due-overdue" : "due-today"}>
                        {dueLabel}{fmt(it.next_due_at)}
                      </span>
                    </p>
                    {it.notes && <p className="care-notes">{it.notes}</p>}
                  </div>
                </div>

                <button className="care-del" onClick={() => remove(it.id)}>Hapus</button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

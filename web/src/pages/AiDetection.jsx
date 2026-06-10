import { useRef, useState } from "react";
import api, { ensureCsrf } from "../lib/api.js";
import "./AiDetection.css";

export default function AiDetection() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);

  const pick = (f) => {
    if (!f || !f.type.startsWith("image/")) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError("");
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    pick(e.dataTransfer.files[0]);
  };

  const analyze = async () => {
    if (!file) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      await ensureCsrf();
      const fd = new FormData();
      fd.append("image", file);
      const { data } = await api.post("/api/detect", fd, { headers: { "Content-Type": "multipart/form-data" } });
      setResult(data.data);
    } catch (err) {
      const msg = err?.response?.data?.message;
      setError(msg ? `${msg}` : "Gagal menganalisis. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="section detect-page">
      <div className="container detect-container">
        <div className="page-head">
          <span className="pill-badge">🤖 AI Powered</span>
          <h1 className="page-title">Deteksi Jenis Ikan dengan AI</h1>
          <p className="page-subtitle">Unggah foto ikan, AI akan mengidentifikasi spesiesnya.</p>
        </div>

        <div
          className={`upload-zone ${drag ? "drag" : ""}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
        >
          {preview ? (
            <img src={preview} alt="preview" className="upload-preview" />
          ) : (
            <>
              <div className="upload-icon">📷</div>
              <p className="upload-title">Klik atau seret foto ikan ke sini</p>
              <p className="upload-sub">JPG, PNG, WEBP • maks 8MB</p>
            </>
          )}
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files[0])} />
        </div>

        {file && (
          <button className="btn btn-primary detect-btn" onClick={analyze} disabled={busy}>
            {busy ? "🔍 Menganalisis…" : "🔍 Analisis dengan AI"}
          </button>
        )}

        {error && <p className="fish-state error">{error}</p>}

        {result && (
          <div className="result-box card">
            {result.mode === "mock" && (
              <div className="mock-note">
                ⚠️ Ini hasil <b>contoh</b> (acak). Aktifkan Gemini dengan mengisi API key di <code>.env</code> untuk deteksi sungguhan.
              </div>
            )}
            <div className="result-head">
              <span className="result-icon">🐟</span>
              <div>
                <h3 className="result-name">{result.name}</h3>
                {result.latin && <p className="result-latin">{result.latin}</p>}
              </div>
            </div>

            {result.confidence != null && (
              <div className="conf-wrap">
                <div className="conf-label">
                  <span>Tingkat keyakinan AI</span><span>{result.confidence}%</span>
                </div>
                <div className="conf-bar"><div className="conf-fill" style={{ width: `${result.confidence}%` }} /></div>
              </div>
            )}

            <div className="facts">
              {Object.entries(result.facts || {}).map(([k, v]) => (
                <div className="fact" key={k}>
                  <span className="fact-k">{k}</span>
                  <span className="fact-v">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

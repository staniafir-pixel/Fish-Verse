import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section
      className="section"
      style={{
        minHeight: "80vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: "18px",
        paddingTop: "var(--navbar-h)",
      }}
    >
      <span className="pill-badge">404</span>
      <h1 className="text-glow" style={{ fontSize: "clamp(2.5rem, 8vw, 5rem)" }}>
        Tersesat di Laut
      </h1>
      <p style={{ color: "var(--text-muted)", maxWidth: 420 }}>
        Halaman yang kamu cari sepertinya berenang terlalu jauh. Mari kembali ke beranda.
      </p>
      <Link to="/" className="btn btn-primary">Kembali ke Beranda</Link>
    </section>
  );
}

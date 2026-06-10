import "./Placeholder.css";

/* Placeholder gambar bertema aquarium.
   Dipakai sampai gambar asli tersedia.
   <Placeholder label="Foto Ikan" ratio="4/3" /> */
export default function Placeholder({ label = "Gambar", ratio = "16/9" }) {
  return (
    <div className="ph" style={{ aspectRatio: ratio }}>
      <svg viewBox="0 0 80 44" width="64" className="ph-fish">
        <ellipse cx="34" cy="22" rx="26" ry="14" fill="currentColor" />
        <path d="M58 22l20-12v24L58 22z" fill="currentColor" />
        <circle cx="20" cy="19" r="3" fill="#0a1a2e" />
      </svg>
      <span className="ph-label">{label}</span>
    </div>
  );
}

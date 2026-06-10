import "./OceanBackground.css";

/* ── Definisi 5 jenis ikan SVG (referensi AquaVista main.js) ── */
const fishSVGs = {
  clownfish: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 38">
    <ellipse cx="30" cy="19" rx="22" ry="12" fill="#ff7f2a"/>
    <rect x="16" y="9" width="5" height="20" rx="2.5" fill="white" opacity="0.88"/>
    <rect x="29" y="9" width="4" height="20" rx="2" fill="white" opacity="0.88"/>
    <path d="M52 19 L62 9 L64 14 L62 19 L64 24 L62 29 Z" fill="#c45a00"/>
    <circle cx="11" cy="16" r="4" fill="white"/>
    <circle cx="11" cy="16" r="2.3" fill="#111"/>
    <circle cx="10" cy="15" r="0.8" fill="white"/>
    <path d="M5 19 Q8 22 11 20" fill="none" stroke="#c45a00" stroke-width="1.2"/>
  </svg>`,
  blueTang: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 42">
    <ellipse cx="28" cy="21" rx="21" ry="13" fill="#0066cc"/>
    <path d="M49 21 L60 11 L64 16 L60 21 L64 26 L60 31 Z" fill="#ffcc00"/>
    <path d="M18 32 Q28 40 38 32" fill="#ffcc00" opacity="0.9"/>
    <path d="M14 12 Q28 7 43 12" stroke="#55aaff" stroke-width="2" fill="none"/>
    <ellipse cx="28" cy="18" rx="9" ry="5" fill="rgba(100,170,255,0.28)"/>
    <circle cx="12" cy="18" r="3.8" fill="white"/>
    <circle cx="12" cy="18" r="2.2" fill="#111"/>
    <circle cx="11" cy="17" r="0.8" fill="white"/>
  </svg>`,
  koi: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 40">
    <ellipse cx="31" cy="20" rx="24" ry="13" fill="#ff4444"/>
    <ellipse cx="22" cy="15" rx="11" ry="8" fill="white" opacity="0.65"/>
    <ellipse cx="40" cy="23" rx="9" ry="6" fill="white" opacity="0.45"/>
    <path d="M55 20 L63 9 L68 14 L65 20 L68 26 L63 31 Z" fill="#ff4444"/>
    <path d="M55 20 L63 11 L63 29 Z" fill="#cc2200" opacity="0.4"/>
    <path d="M18 9 Q31 2 44 8" stroke="#cc2200" stroke-width="2" fill="none"/>
    <circle cx="11" cy="17" r="3.8" fill="white"/>
    <circle cx="11" cy="17" r="2.3" fill="#111"/>
    <circle cx="10" cy="16" r="0.8" fill="white"/>
    <path d="M7 19 Q3 17 1 15" stroke="#ff8888" stroke-width="1.2" fill="none"/>
    <path d="M7 20 Q3 22 1 24" stroke="#ff8888" stroke-width="1.2" fill="none"/>
  </svg>`,
  redFish: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 58 34">
    <ellipse cx="26" cy="17" rx="20" ry="11" fill="#cc2255"/>
    <path d="M46 17 L56 8 L58 12 L56 17 L58 22 L56 26 Z" fill="#991133"/>
    <path d="M15 9 Q26 3 37 8" stroke="#ff4477" stroke-width="2" fill="none"/>
    <path d="M18 24 Q26 29 36 25" stroke="#ff4477" stroke-width="1.5" fill="none"/>
    <ellipse cx="26" cy="14" rx="8" ry="4" fill="rgba(255,100,150,0.2)"/>
    <circle cx="11" cy="14" r="3.2" fill="white"/>
    <circle cx="11" cy="14" r="1.9" fill="#222"/>
    <circle cx="10" cy="13" r="0.7" fill="white"/>
  </svg>`,
  greenFish: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 36">
    <ellipse cx="27" cy="18" rx="22" ry="11" fill="#1a9960"/>
    <ellipse cx="27" cy="21" rx="17" ry="6" fill="#33cc88" opacity="0.35"/>
    <path d="M49 18 L58 9 L60 13 L58 18 L60 23 L58 27 Z" fill="#0d7047"/>
    <path d="M16 9 Q27 2 40 8" stroke="#33cc88" stroke-width="2" fill="none"/>
    <ellipse cx="20" cy="21" rx="7" ry="3" fill="#0d7047" opacity="0.65" transform="rotate(-20 20 21)"/>
    <circle cx="11" cy="15" r="3.6" fill="white"/>
    <circle cx="11" cy="15" r="2.1" fill="#111"/>
    <circle cx="10" cy="14" r="0.7" fill="white"/>
  </svg>`,
};

const fishData = [
  { type: "clownfish", w: 58, top: 18, duration: 18, delay: 0 },
  { type: "blueTang", w: 50, top: 38, duration: 22, delay: 3, reverse: true },
  { type: "koi", w: 78, top: 56, duration: 15, delay: 6 },
  { type: "redFish", w: 42, top: 68, duration: 20, delay: 1, reverse: true },
  { type: "greenFish", w: 55, top: 43, duration: 26, delay: 8 },
  { type: "clownfish", w: 38, top: 26, duration: 30, delay: 14, reverse: true },
  { type: "blueTang", w: 65, top: 62, duration: 17, delay: 5 },
  { type: "koi", w: 52, top: 13, duration: 24, delay: 9, reverse: true },
  { type: "redFish", w: 70, top: 75, duration: 19, delay: 16 },
  { type: "greenFish", w: 44, top: 49, duration: 28, delay: 2, reverse: true },
];

/* Dihitung sekali di module scope → stabil antar render */
const RAY_COUNT = 12;
const rays = Array.from({ length: RAY_COUNT }, (_, i) => ({
  left: 5 + (i / (RAY_COUNT - 1)) * 90,
  angle: -35 + (i / (RAY_COUNT - 1)) * 70,
  duration: 5 + Math.random() * 7,
  delay: Math.random() * 9,
}));

const bubbles = Array.from({ length: 22 }, () => ({
  size: 4 + Math.random() * 16,
  left: Math.random() * 100,
  duration: 8 + Math.random() * 14,
  delay: Math.random() * 18,
}));

export default function OceanBackground() {
  return (
    <div className="ocean" aria-hidden="true">
      <div className="ocean-gradient" />

      {/* Light rays menyudut */}
      <div className="rays">
        {rays.map((r, i) => (
          <span
            key={i}
            className="ray"
            style={{
              left: `${r.left}%`,
              "--ray-angle": `${r.angle}deg`,
              "--ray-duration": `${r.duration}s`,
              "--ray-delay": `-${r.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Gelembung */}
      {bubbles.map((b, i) => (
        <span
          key={i}
          className="bubble"
          style={{
            width: b.size,
            height: b.size,
            left: `${b.left}%`,
            "--bubble-duration": `${b.duration}s`,
            "--bubble-delay": `-${b.delay}s`,
          }}
        />
      ))}

      {/* Ikan berenang */}
      <div className="fish-container">
        {fishData.map((f, i) => (
          <div
            key={i}
            className={`fish ${f.reverse ? "reverse" : ""}`}
            style={{
              top: `${f.top}%`,
              "--swim-duration": `${f.duration}s`,
              "--swim-delay": `-${f.delay}s`,
            }}
          >
            <div
              className="fish-body"
              style={{ width: `${f.w}px` }}
              dangerouslySetInnerHTML={{ __html: fishSVGs[f.type] }}
            />
          </div>
        ))}
      </div>

      {/* Coral */}
      <div className="coral" style={{ left: "3%" }}>
        <svg width="60" height="80" viewBox="0 0 60 80">
          <path d="M30 80 L30 40 M30 40 L20 20 M30 40 L40 18 M30 40 L15 35 M30 40 L45 30" stroke="#0f3a5c" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="20" cy="20" r="5" fill="#0d3a50" />
          <circle cx="40" cy="18" r="6" fill="#0d3a50" />
          <circle cx="15" cy="35" r="4" fill="#0d3a50" />
          <circle cx="45" cy="30" r="5" fill="#0d3a50" />
        </svg>
      </div>
      <div className="coral" style={{ left: "12%" }}>
        <svg width="40" height="60" viewBox="0 0 40 60">
          <path d="M20 60 L20 20" stroke="#1a5a3a" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="20" cy="18" rx="10" ry="6" fill="#1a5a3a" opacity="0.7" />
        </svg>
      </div>
      <div className="coral" style={{ right: "8%" }}>
        <svg width="50" height="70" viewBox="0 0 50 70">
          <path d="M25 70 L25 35 M25 35 L10 15 M25 35 L40 12 M25 35 L5 28 M25 35 L42 22" stroke="#3a1a5a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <circle cx="10" cy="15" r="5" fill="#3a1a5a" />
          <circle cx="40" cy="12" r="5.5" fill="#3a1a5a" />
          <circle cx="5" cy="28" r="4" fill="#3a1a5a" />
          <circle cx="42" cy="22" r="4.5" fill="#3a1a5a" />
        </svg>
      </div>
      <div className="coral" style={{ right: "20%" }}>
        <svg width="35" height="55" viewBox="0 0 35 55">
          <path d="M17 55 L17 20" stroke="#1a4a2a" strokeWidth="3" fill="none" />
          <polygon points="17,5 8,18 26,18" fill="#1a4a2a" opacity="0.8" />
        </svg>
      </div>

      {/* Dasar laut */}
      <div className="seabed" />
      <div className="seabed-detail" />
    </div>
  );
}

import "./Avatar.css";

/* Avatar: tampilkan foto kalau ada, kalau tidak pakai inisial nama. */
export default function Avatar({ url, name, size = 40 }) {
  if (url) {
    return (
      <img
        className="avatar-img"
        src={url}
        alt={name || "avatar"}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="avatar-fallback"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
    >
      {name?.[0]?.toUpperCase() || "?"}
    </div>
  );
}

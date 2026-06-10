import { Link } from "react-router-dom";
import { navLinks } from "../routes.js";
import "./Footer.css";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <span className="footer-name">Aquavi</span>
          <p className="footer-tagline">
            Platform komunitas akuarium — temukan, jual beli, pelajari, dan
            terhubung dengan pecinta ikan di seluruh dunia.
          </p>
        </div>

        <div className="footer-col">
          <h4>Jelajah</h4>
          <ul>
            {navLinks.slice(0, 4).map((l) => (
              <li key={l.path}>
                <Link to={l.path}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-col">
          <h4>Komunitas</h4>
          <ul>
            <li><Link to="/forum">Forum Konsultasi</Link></li>
            <li><Link to="/sosmed">Sosmed Ikan</Link></li>
            <li><Link to="/leaderboard">Leaderboard</Link></li>
            <li><Link to="/trophy-room">Trophy Room</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Akun</h4>
          <ul>
            <li><Link to="/login">Masuk</Link></li>
            <li><Link to="/register">Daftar</Link></li>
            <li><Link to="/profil">Profil</Link></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Aquavi. Semua hak dilindungi.</span>
      </div>
    </footer>
  );
}

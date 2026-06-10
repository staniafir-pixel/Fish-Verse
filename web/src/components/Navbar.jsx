import { useState } from "react";
import { NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { navLinks } from "../routes.js";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";
import "./Navbar.css";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    setMobileOpen(false);
    try {
      await logout();
    } catch {
      // abaikan; tetap arahkan ke beranda
    }
    navigate("/");
  };

  const isChildActive = (children) =>
    children?.some((c) => c.path === location.pathname);

  return (
    <header className="navbar-wrap">
      <nav className="navbar">
        {/* Kiri: logo + nama */}
        <Link to="/" className="nav-brand" onClick={() => setMobileOpen(false)}>
          <span className="nav-logo" aria-hidden="true">
            <svg viewBox="0 0 64 64" width="34" height="34">
              <defs>
                <linearGradient id="navfish" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#5fd0ff" />
                  <stop offset="1" stopColor="#00b4e6" />
                </linearGradient>
              </defs>
              <path d="M10 32c8-12 26-12 34 0-8 12-26 12-34 0z" fill="url(#navfish)" />
              <path d="M44 32l10-8v16l-10-8z" fill="url(#navfish)" />
              <circle cx="19" cy="29" r="2.4" fill="#0a1a2e" />
            </svg>
          </span>
          <span className="nav-name">Aquavi</span>
        </Link>

        {/* Tengah: menu */}
        <ul className={`nav-menu ${mobileOpen ? "open" : ""}`}>
          {navLinks.map((link) =>
            link.children ? (
              <li
                key={link.label}
                className="nav-dropdown"
                onMouseEnter={() => setCommunityOpen(true)}
                onMouseLeave={() => setCommunityOpen(false)}
              >
                <button
                  type="button"
                  className={`nav-item ${isChildActive(link.children) ? "active" : ""}`}
                  onClick={() => setCommunityOpen((v) => !v)}
                >
                  {link.label}
                  <svg className="caret" viewBox="0 0 24 24" width="14" height="14">
                    <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
                <ul className={`dropdown-panel ${communityOpen ? "show" : ""}`}>
                  {link.children.map((child) => (
                    <li key={child.path}>
                      <NavLink
                        to={child.path}
                        className={({ isActive }) =>
                          `dropdown-link ${isActive ? "active" : ""}`
                        }
                        onClick={() => {
                          setCommunityOpen(false);
                          setMobileOpen(false);
                        }}
                      >
                        {child.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </li>
            ) : (
              <li key={link.path}>
                <NavLink
                  to={link.path}
                  end={link.path === "/"}
                  className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </NavLink>
              </li>
            )
          )}
        </ul>

        {/* Kanan: auth */}
        <div className="nav-auth">
          {user ? (
            <>
              <Link to={`/u/${user.id}`} className="nav-user" onClick={() => setMobileOpen(false)}>
                <Avatar url={user.avatar_url} name={user.name} size={28} />
                <span>{user.name?.split(" ")[0] || "Aquarist"}</span>
              </Link>
              <button type="button" className="nav-register" onClick={handleLogout}>
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login" onClick={() => setMobileOpen(false)}>
                Masuk
              </Link>
              <Link to="/register" className="nav-register" onClick={() => setMobileOpen(false)}>
                Daftar
              </Link>
            </>
          )}
        </div>

        {/* Toggle mobile */}
        <button
          type="button"
          className={`nav-burger ${mobileOpen ? "open" : ""}`}
          aria-label="Menu"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
      </nav>
    </header>
  );
}

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/I18nContext";
import usFlag from "../assets/flags/us.svg";
import mmFlag from "../assets/flags/mm.svg";

export default function Navbar() {
  const { token, logout } = useAuth();
  const { language, setLanguage, t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;
  const logoPath = token ? "/dashboard" : "/";

  const privateLinks = [
    { path: "/dashboard", key: "dashboard" },
    { path: "/deposit", key: "deposit" },
    { path: "/withdraw", key: "withdraw" },
    { path: "/transactions", key: "history" },
  ];

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/");
  };

  useEffect(() => {
    closeMenu();
  }, [location.pathname, token]);

  useEffect(() => {
    const isMobileViewport = window.matchMedia("(max-width: 640px)").matches;
    if (!isMobileViewport) {
      return;
    }

    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const languageSwitcher = (
    <div className="nav-lang-switch" role="group" aria-label="Language switcher">
      <button
        type="button"
        className={`nav-lang-btn ${language === "eng" ? "active" : ""}`}
        aria-label="English"
        title="English"
        onClick={() => setLanguage("eng")}
      >
        <img className="nav-flag-img" src={usFlag} alt="" aria-hidden="true" />
      </button>
      <button
        type="button"
        className={`nav-lang-btn ${language === "mm" ? "active" : ""}`}
        aria-label="Myanmar"
        title="Myanmar"
        onClick={() => setLanguage("mm")}
      >
        <img className="nav-flag-img" src={mmFlag} alt="" aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-top-row">
          <Link to={logoPath} className="nav-logo">
            {t("brand")}
          </Link>

          <div className="nav-top-actions">
            <button
              type="button"
              className={`nav-hamburger ${menuOpen ? "is-open" : ""}`}
              aria-label={t("nav.toggleMenu")}
              aria-controls="main-nav-links"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <button
          type="button"
          className={`nav-backdrop ${menuOpen ? "is-open" : ""}`}
          aria-label={t("nav.toggleMenu")}
          onClick={closeMenu}
        />

        <div className={`nav-drawer ${menuOpen ? "is-open" : ""}`}>
          <div className="nav-drawer-head">
            <Link to={logoPath} className="nav-drawer-logo" onClick={closeMenu}>
              {t("brand")}
            </Link>
            <button
              type="button"
              className="nav-drawer-close"
              aria-label={t("nav.toggleMenu")}
              onClick={closeMenu}
            >
              ×
            </button>
          </div>

          <div id="main-nav-links" className="nav-links">
            {!token && (
              <>
                <Link to="/" className={`nav-link ${isActive("/") ? "active" : ""}`} onClick={closeMenu}>
                  {t("nav.market")}
                </Link>
                <Link to="/login" className="nav-btn-auth" onClick={closeMenu}>
                  {t("nav.signIn")}
                </Link>
                <Link to="/register" className="nav-btn-auth nav-btn-signup" onClick={closeMenu}>
                  {t("nav.signUp")}
                </Link>
              </>
            )}

            {token &&
              privateLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`nav-link ${isActive(link.path) ? "active" : ""}`}
                  onClick={closeMenu}
                >
                  {t(`nav.${link.key}`)}
                </Link>
              ))}

            {token && (
              <button onClick={handleLogout} className="nav-btn-logout">
                {t("nav.logout")}
              </button>
            )}

            {languageSwitcher}
          </div>
        </div>
      </div>
    </nav>
  );
}

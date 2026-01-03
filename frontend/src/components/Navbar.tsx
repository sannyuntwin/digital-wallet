import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  const publicLinks = [
    { path: "/", label: "Login" },
    { path: "/register", label: "Register" },
  ];

  const privateLinks = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/transfer", label: "Transfer" },
    { path: "/transactions", label: "Transactions" },
  ];

  if (!token) {
    return (
      <nav style={styles.publicNavbar}>
        <div style={styles.navContainer}>
          <Link to="/" style={styles.logo}>
            Digital Wallet
          </Link>
          <div style={styles.navLinks}>
            {publicLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                style={{
                  ...styles.navLink,
                  ...(isActive(link.path) ? styles.activeNavLink : {}),
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav style={styles.privateNavbar}>
      <div style={styles.navContainer}>
        <Link to="/dashboard" style={styles.logo}>
          Digital Wallet
        </Link>

        {/* Desktop Navigation */}
        <div style={styles.navLinks}>
          {privateLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                ...styles.navLink,
                ...(isActive(link.path) ? styles.activeNavLink : {}),
              }}
            >
              {link.label}
            </Link>
          ))}
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          style={styles.menuButton}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          <span style={styles.menuIcon}>{isMenuOpen ? "×" : "☰"}</span>
        </button>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div style={styles.mobileMenu}>
          {privateLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              style={{
                ...styles.mobileNavLink,
                ...(isActive(link.path) ? styles.activeMobileNavLink : {}),
              }}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <button
            onClick={handleLogout}
            style={styles.mobileLogoutButton}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

const styles: Record<string, React.CSSProperties> = {
  publicNavbar: {
    backgroundColor: "#007bff",
    padding: "0",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },
  privateNavbar: {
    backgroundColor: "#343a40",
    padding: "0",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },
  navContainer: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 20px",
    height: "60px",
  },
  logo: {
    color: "white",
    fontSize: "20px",
    fontWeight: "bold",
    textDecoration: "none",
    display: "flex",
    alignItems: "center",
  },
  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: "20px",
  },
  navLink: {
    color: "rgba(255, 255, 255, 0.8)",
    textDecoration: "none",
    padding: "8px 16px",
    borderRadius: "4px",
    transition: "all 0.2s ease",
    fontSize: "14px",
    fontWeight: "500",
  },
  activeNavLink: {
    color: "white",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  logoutButton: {
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: "500",
    transition: "background-color 0.2s ease",
  },
  menuButton: {
    display: "none",
    background: "none",
    border: "none",
    color: "white",
    fontSize: "24px",
    cursor: "pointer",
    padding: "8px",
  },
  menuIcon: {
    fontSize: "24px",
    fontWeight: "bold",
  },
  mobileMenu: {
    display: "none",
    flexDirection: "column",
    backgroundColor: "#343a40",
    borderTop: "1px solid #495057",
    padding: "20px",
  },
  mobileNavLink: {
    color: "rgba(255, 255, 255, 0.8)",
    textDecoration: "none",
    padding: "12px 0",
    borderBottom: "1px solid #495057",
    fontSize: "16px",
  },
  activeMobileNavLink: {
    color: "white",
    fontWeight: "500",
  },
  mobileLogoutButton: {
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    padding: "12px 16px",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "500",
    marginTop: "16px",
    alignSelf: "flex-start",
  },
};

// Responsive styles
const responsiveStyles = `
  @media (max-width: 768px) {
    .nav-links {
      display: none;
    }
    
    .menu-button {
      display: block;
    }
    
    .mobile-menu {
      display: flex;
    }
  }
`;

// Inject responsive styles
if (typeof document !== "undefined") {
  const styleElement = document.createElement("style");
  styleElement.textContent = responsiveStyles;
  document.head.appendChild(styleElement);
}
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/Theme.css";
import "../styles/Navbar.css";

export default function Navbar() {
  const { token, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  // If not logged in, show simple public navbar
  if (!token) {
    return (
      <nav className="navbar">
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            Burmese Fund
          </Link>
          <div className="nav-links">
            <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Home</Link>
            <Link to="/login" className={`nav-link ${isActive('/login') ? 'active' : ''}`}>Login</Link>
            <Link to="/register" className={`nav-link ${isActive('/register') ? 'active' : ''}`}>Register</Link>
          </div>
        </div>
      </nav>
    );
  }

  // Private Navbar
  const links = [
    { path: "/dashboard", label: "Dashboard" },
    { path: "/deposit", label: "Deposit" },
    { path: "/withdraw", label: "Withdraw" },
    { path: "/transactions", label: "History" },
  ];

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/dashboard" className="nav-logo">
          Burmese Fund
        </Link>

        <div className="nav-links">
          {links.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`nav-link ${isActive(link.path) ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
          <button onClick={handleLogout} className="nav-btn-logout">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import type { ApiError } from "../types";
import "../styles/Home.css";

export default function Home() {
  const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDemoEnter = async () => {
    setDemoLoading(true);
    setError(null);

    try {
      const res = await api.post("/auth/login", {
        email: "user@example.com",
        password: "user123456",
      });
      login(res.data.token);
      navigate("/dashboard");
    } catch (err: any) {
      const apiError = err as ApiError;
      setError(apiError.response?.data?.message || "Demo is temporarily unavailable.");
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <main className="home-page">
      <section className="home-hero">
        <p className="home-kicker">Burmese Fund</p>
        <h1>Modern Digital Wallet for Daily Money Management</h1>
        <p>
          Burmese Fund helps users register, sign in, deposit money, withdraw money,
          and review wallet history in one simple and secure experience.
        </p>

        <div className="home-cta">
          {token ? (
            <button className="home-btn home-btn-primary" onClick={() => navigate("/dashboard")}>
              Go to Dashboard
            </button>
          ) : (
            <>
              <button className="home-btn home-btn-primary" onClick={() => navigate("/login")}>
                Login
              </button>
              <button className="home-btn home-btn-outline" onClick={() => navigate("/register")}>
                Create Account
              </button>
              <button
                className="home-btn home-btn-demo"
                onClick={handleDemoEnter}
                disabled={demoLoading}
              >
                {demoLoading ? "Opening Demo..." : "Try Demo"}
              </button>
            </>
          )}
        </div>

        {!token && (
          <p className="home-demo-note">
            {DEMO_MODE ? "Demo mode is active for sales previews." : "Demo account is available for sales previews."}
          </p>
        )}

        {error && <p className="home-demo-error">{error}</p>}
      </section>

      <section className="home-features">
        <article>
          <h3>Fast Access</h3>
          <p>Register and login quickly with a clean flow built for real users.</p>
        </article>
        <article>
          <h3>Wallet Actions</h3>
          <p>Deposit and withdraw money with clear balance updates in real time.</p>
        </article>
        <article>
          <h3>History Tracking</h3>
          <p>Review transaction history to keep your account activity transparent.</p>
        </article>
      </section>
    </main>
  );
}

import { useEffect, useState } from "react";
import { walletApi } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import type { ApiError, WalletResponse } from "../types";
import "../styles/Theme.css";
import "../styles/Dashboard.css";

export default function Dashboard() {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const firstName = user?.email?.split("@")[0] || "there";

  useEffect(() => {
    const fetchWalletBalance = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        setError(null);

        const response = await walletApi.get<WalletResponse>(`/wallet/${user.id}`);
        setBalance(response.data.balance);
      } catch (err: any) {
        const apiError = err as ApiError;

        if (apiError.response?.status === 404) {
          // Wallet doesn't exist? Create one!
          try {
            const createRes = await walletApi.post("/wallet", { userId: user.id });
            setBalance(createRes.data.balance);
            return;
          } catch (createErr) {
            console.error("Failed to auto-create wallet", createErr);
          }
        }

        // Handle authentication errors
        if (apiError.response?.status === 401 || apiError.response?.status === 403) {
          logout();
          navigate("/login");
          return;
        }

        setError(apiError.response?.data?.message || "Failed to load wallet balance");
      } finally {
        setLoading(false);
      }
    };

    // Check if user is authenticated
    if (!token) {
      navigate("/login");
      return;
    }

    if (user) {
      fetchWalletBalance();
    }
  }, [token, user, logout, navigate]);

  return (
    <main className="dashboard-page">
      <div className="dashboard-glow dashboard-glow-left" />
      <div className="dashboard-glow dashboard-glow-right" />

      <section className="dashboard-shell">
        <header className="dashboard-topbar">
          <div>
            <p className="dashboard-kicker">Burmese Fund Control Center</p>
            <h1 className="dashboard-title">Welcome back, {firstName}</h1>
            <p className="dashboard-subtitle">Manage your Burmese Fund account, including deposits, withdrawals, and history.</p>
          </div>

          <div className="dashboard-top-actions">
            <button className="dashboard-btn dashboard-btn-ghost" onClick={() => window.location.reload()}>
              Refresh
            </button>
            <button className="dashboard-btn dashboard-btn-danger" onClick={logout}>
              Logout
            </button>
          </div>
        </header>

        {loading && (
          <section className="dashboard-loading-card">
            <div className="dashboard-loader" />
            <p>Loading wallet balance...</p>
          </section>
        )}

        {error && (
          <section className="dashboard-error-card">
            <h3>Could not load dashboard</h3>
            <p>{error}</p>
            <button className="dashboard-btn dashboard-btn-danger" onClick={() => window.location.reload()}>
              Retry
            </button>
          </section>
        )}

        {!loading && !error && balance !== null && (
          <section className="dashboard-grid">
            <article className="dashboard-balance-card">
              <p className="dashboard-balance-label">Available Balance</p>
              <p className="dashboard-balance-value">${balance.toFixed(2)}</p>
              <div className="dashboard-meta-row">
                <div>
                  <span className="dashboard-meta-label">Account</span>
                  <strong>{user?.email}</strong>
                </div>
                <div>
                  <span className="dashboard-meta-label">User ID</span>
                  <strong>{user?.id}</strong>
                </div>
              </div>
            </article>

            <aside className="dashboard-actions-card">
              <h3>Quick Actions</h3>
              <p>Choose what you want to do next.</p>

              <button className="dashboard-btn dashboard-btn-primary" onClick={() => navigate("/deposit")}>
                Deposit Money
              </button>
              <button className="dashboard-btn dashboard-btn-danger" onClick={() => navigate("/withdraw")}>
                Withdraw Money
              </button>
              <button className="dashboard-btn dashboard-btn-secondary" onClick={() => navigate("/transactions")}>
                View Transactions
              </button>
            </aside>
          </section>
        )}
      </section>
    </main>
  );
}

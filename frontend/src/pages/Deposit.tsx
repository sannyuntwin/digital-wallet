import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { walletApi } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import type { ApiError } from "../types";
import "../styles/Theme.css";
import "../styles/Dashboard.css";
import "../styles/Deposit.css";

type FlashMessage = {
  type: "success" | "error";
  text: string;
};

export default function Deposit() {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState<number | null>(null);
  const [message, setMessage] = useState<FlashMessage | null>(null);
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadBalance = async () => {
      if (!user?.id) return;
      try {
        const response = await walletApi.get(`/wallet/${user.id}`);
        setBalance(response.data.balance);
      } catch (err: any) {
        const apiError = err as ApiError;
        if (apiError.response?.status === 404) {
          const created = await walletApi.post("/wallet", { userId: user.id });
          setBalance(created.data.balance);
          return;
        }
        if (apiError.response?.status === 401 || apiError.response?.status === 403) {
          logout();
          navigate("/login");
        }
      }
    };

    if (!token) {
      navigate("/login");
      return;
    }

    loadBalance();
  }, [token, user, logout, navigate]);

  const submitDeposit = async (amountValue: number) => {
    if (!user?.id) return null;
    try {
      return await walletApi.post("/wallet/deposit", { userId: user.id, amount: amountValue });
    } catch (err: any) {
      const apiError = err as ApiError;
      if (apiError.response?.status !== 404) {
        throw err;
      }

      await walletApi.post("/wallet", { userId: user.id });
      return walletApi.post("/wallet/deposit", { userId: user.id, amount: amountValue });
    }
  };

  const handleDeposit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage(null);

    const amountValue = Number(amount);
    if (!Number.isFinite(amountValue) || amountValue <= 0) {
      setMessage({ type: "error", text: "Please enter a valid amount greater than 0." });
      return;
    }

    setLoading(true);
    try {
      const response = await submitDeposit(amountValue);
      setBalance(response?.data.balance ?? balance);
      setAmount("");
      setMessage({ type: "success", text: "Deposit successful." });
    } catch (err: any) {
      const apiError = err as ApiError;

      if (apiError.response?.status === 401 || apiError.response?.status === 403) {
        logout();
        navigate("/login");
        return;
      }

      setMessage({ type: "error", text: apiError.response?.data?.message || "Deposit failed." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="dashboard-page">
      <section className="deposit-shell">
        <div className="deposit-card">
          <div className="deposit-header">
            <h1>Deposit Money</h1>
            <p>Add funds to your Burmese Fund wallet.</p>
          </div>

          <div className="deposit-balance-box">
            <span>Current Balance</span>
            <strong>{balance === null ? "..." : `$${Number(balance).toFixed(2)}`}</strong>
          </div>

          {message && (
            <div className={`deposit-message ${message.type === "success" ? "deposit-success" : "deposit-error"}`}>
              {message.text}
            </div>
          )}

          <form className="deposit-form" onSubmit={handleDeposit}>
            <label htmlFor="amount">Amount</label>
            <input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />

            <div className="deposit-actions">
              <button type="button" className="dashboard-btn dashboard-btn-secondary" onClick={() => navigate("/dashboard")}>
                Back
              </button>
              <button type="submit" className="dashboard-btn dashboard-btn-primary" disabled={loading}>
                {loading ? "Depositing..." : "Deposit"}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

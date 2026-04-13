import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { walletApi } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/I18nContext";
import type { ApiError } from "../types";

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
  const { t } = useI18n();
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
      setMessage({ type: "error", text: t("deposit.validationInvalidAmount") });
      return;
    }

    setLoading(true);
    try {
      const response = await submitDeposit(amountValue);
      setBalance(response?.data.balance ?? balance);
      setAmount("");
      setMessage({ type: "success", text: t("deposit.success") });
    } catch (err: any) {
      const apiError = err as ApiError;

      if (apiError.response?.status === 401 || apiError.response?.status === 403) {
        logout();
        navigate("/login");
        return;
      }

      setMessage({ type: "error", text: apiError.response?.data?.message || t("deposit.failed") });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="dashboard-page">
      <section className="deposit-shell">
        <div className="deposit-card">
          <div className="deposit-header">
            <h1>{t("deposit.title")}</h1>
            <p>{t("deposit.subtitle")}</p>
          </div>

          <div className="deposit-balance-box">
            <span>{t("deposit.currentBalance")}</span>
            <strong>{balance === null ? "..." : `$${Number(balance).toFixed(2)}`}</strong>
          </div>

          {message && (
            <div className={`deposit-message ${message.type === "success" ? "deposit-success" : "deposit-error"}`}>
              {message.text}
            </div>
          )}

          <form className="deposit-form" onSubmit={handleDeposit}>
            <label htmlFor="amount">{t("deposit.amount")}</label>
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
                {t("deposit.back")}
              </button>
              <button type="submit" className="dashboard-btn dashboard-btn-primary" disabled={loading}>
                {loading ? t("deposit.depositing") : t("deposit.deposit")}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

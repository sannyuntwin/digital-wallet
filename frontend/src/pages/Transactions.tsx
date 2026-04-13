import { useEffect, useState } from "react";
import { transactionApi } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/I18nContext";
import { useNavigate } from "react-router-dom";

type Transaction = {
  id: string;
  fromUserId: number;
  toUserId: number;
  amount: string;
  status: string;
  createdAt: string;
};

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();

  const getStatusLabel = (status: string) => {
    if (status === "COMPLETED") return t("transactions.statusCompleted");
    if (status === "PENDING") return t("transactions.statusPending");
    if (status === "FAILED") return t("transactions.statusFailed");
    return status;
  };

  useEffect(() => {
    if (user) {
      transactionApi.get<Transaction[]>(`/transaction/history/${user.id}`)
        .then(res => setTransactions(res.data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <main className="tx-page">
      <section className="tx-shell">
        <header className="tx-header">
          <h1>{t("transactions.title")}</h1>
          <button onClick={() => navigate("/dashboard")} className="dashboard-btn dashboard-btn-secondary">
            {t("transactions.backToTrading")}
          </button>
        </header>

        {loading ? (
          <div className="tx-loading">
            <div className="dashboard-loader" />
            <p>{t("transactions.loadingHistory")}</p>
          </div>
        ) : (
          <div className="tx-table-wrap">
            <table className="tx-table">
              <thead>
                <tr>
                  <th>{t("transactions.date")}</th>
                  <th>{t("transactions.type")}</th>
                  <th>{t("transactions.withUserId")}</th>
                  <th>{t("transactions.amount")}</th>
                  <th>{t("transactions.status")}</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isIncoming = tx.toUserId === user?.id;
                  return (
                    <tr key={tx.id}>
                      <td>{new Date(tx.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`tx-type-chip ${isIncoming ? "is-in" : "is-out"}`}>
                          {isIncoming ? t("transactions.received") : t("transactions.sent")}
                        </span>
                      </td>
                      <td>{isIncoming ? tx.fromUserId : tx.toUserId}</td>
                      <td className={isIncoming ? "tx-amount-in" : "tx-amount-out"}>
                        {isIncoming ? "+" : "-"}${Number(tx.amount).toFixed(2)}
                      </td>
                      <td>
                        <span className={`tx-status ${tx.status === "COMPLETED" ? "is-ok" : "is-pending"}`}>
                          {getStatusLabel(tx.status)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="tx-empty">
                      {t("transactions.noTransactions")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

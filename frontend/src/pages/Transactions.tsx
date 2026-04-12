import { useEffect, useState } from "react";
import { transactionApi } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/Theme.css";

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
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      transactionApi.get<Transaction[]>(`/transaction/history/${user.id}`)
        .then(res => setTransactions(res.data))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [user]);

  return (
    <div className="dashboard-container">
      <div className="auth-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </div>

      <div className="dashboard-card">
        <div className="dashboard-header">
          <h2>Transaction History</h2>
          <button onClick={() => navigate("/dashboard")} className="btn-secondary">
            Back
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px" }}>
            <div className="spinner" style={{ margin: "0 auto", borderColor: "#667eea", borderTopColor: "transparent" }}></div>
            <p style={{ marginTop: "10px", color: "#718096" }}>Loading history...</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: 'collapse', marginTop: "10px" }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: "2px solid #e2e8f0" }}>
                  <th style={{ padding: '12px', color: "#4a5568" }}>Date</th>
                  <th style={{ padding: '12px', color: "#4a5568" }}>Type</th>
                  <th style={{ padding: '12px', color: "#4a5568" }}>With User ID</th>
                  <th style={{ padding: '12px', color: "#4a5568" }}>Amount</th>
                  <th style={{ padding: '12px', color: "#4a5568" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(tx => {
                  const isIncoming = tx.toUserId === user?.id;
                  return (
                    <tr key={tx.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                      <td style={{ padding: '16px 12px', color: "#2d3748" }}>{new Date(tx.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '16px 12px' }}>
                        <span style={{
                          padding: '6px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          fontWeight: "600",
                          background: isIncoming ? 'rgba(72, 187, 120, 0.1)' : 'rgba(160, 174, 192, 0.1)',
                          color: isIncoming ? '#2f855a' : '#4a5568'
                        }}>
                          {isIncoming ? 'Received' : 'Sent'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 12px', color: "#4a5568" }}>{isIncoming ? tx.fromUserId : tx.toUserId}</td>
                      <td style={{ padding: '16px 12px', color: isIncoming ? '#38a169' : '#e53e3e', fontWeight: 'bold' }}>
                        {isIncoming ? '+' : '-'}${Number(tx.amount).toFixed(2)}
                      </td>
                      <td style={{ padding: '16px 12px' }}>
                        <span style={{
                          color: tx.status === 'COMPLETED' ? '#38a169' : '#d69e2e',
                          fontWeight: 500,
                          fontSize: "14px"
                        }}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#a0aec0' }}>
                      No transactions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

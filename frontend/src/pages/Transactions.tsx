import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import type { ApiError, Transaction } from "../types";

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await api.get<Transaction[]>("/transactions");
        setTransactions(response.data);
      } catch (err: any) {
        const apiError = err as ApiError;
        
        // Handle authentication errors
        if (apiError.response?.status === 401 || apiError.response?.status === 403) {
          logout();
          navigate("/");
          return;
        }
        
        setError(apiError.response?.data?.message || "Failed to load transactions");
      } finally {
        setLoading(false);
      }
    };

    // Check if user is authenticated
    if (!token) {
      navigate("/");
      return;
    }

    fetchTransactions();
  }, [token, logout, navigate]);

  return (
    <div style={{ maxWidth: 800, margin: "50px auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2>Transactions</h2>
        <button 
          onClick={() => navigate("/dashboard")}
          style={{ 
            padding: "8px 16px", 
            backgroundColor: "#6c757d", 
            color: "white", 
            border: "none", 
            borderRadius: "4px", 
            cursor: "pointer" 
          }}
        >
          Back to Dashboard
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: "20px" }}>
          <p>Loading transactions...</p>
        </div>
      )}

      {error && (
        <div style={{ 
          backgroundColor: "#f8d7da", 
          color: "#721c24", 
          padding: "12px", 
          borderRadius: "4px", 
          marginBottom: "20px" 
        }}>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            style={{ 
              marginTop: "8px", 
              padding: "4px 8px", 
              backgroundColor: "#721c24", 
              color: "white", 
              border: "none", 
              borderRadius: "4px", 
              cursor: "pointer" 
            }}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div style={{ 
          backgroundColor: "#f8f9fa", 
          padding: "20px", 
          borderRadius: "8px" 
        }}>
          {transactions.length === 0 ? (
            <p style={{ textAlign: "center", color: "#6c757d" }}>
              No transactions found.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {transactions.map(tx => (
                <div 
                  key={tx.id} 
                  style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center", 
                    padding: "12px", 
                    backgroundColor: "white", 
                    borderRadius: "6px",
                    border: "1px solid #dee2e6"
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontWeight: "500" }}>
                      {tx.description || `${tx.type === 'credit' ? 'Credit' : 'Debit'} Transaction`}
                    </p>
                    <p style={{ margin: 0, fontSize: "12px", color: "#6c757d" }}>
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ 
                      margin: 0, 
                      fontSize: "16px", 
                      fontWeight: "bold",
                      color: tx.type === 'credit' ? "#28a745" : "#dc3545"
                    }}>
                      {tx.type === 'credit' ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                    </p>
                    <p style={{ 
                      margin: 0, 
                      fontSize: "12px", 
                      color: tx.status === 'completed' ? "#28a745" : tx.status === 'pending' ? "#ffc107" : "#dc3545"
                    }}>
                      {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

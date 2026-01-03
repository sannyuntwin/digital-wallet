import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import type { ApiError, WalletResponse } from "../types";

export default function Dashboard() {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchWalletBalance = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await api.get<WalletResponse>("/wallet");
        setBalance(response.data.balance);
      } catch (err: any) {
        const apiError = err as ApiError;
        
        // Handle authentication errors
        if (apiError.response?.status === 401 || apiError.response?.status === 403) {
          logout();
          navigate("/");
          return;
        }
        
        setError(apiError.response?.data?.message || "Failed to load wallet balance");
      } finally {
        setLoading(false);
      }
    };

    // Check if user is authenticated
    if (!token) {
      navigate("/");
      return;
    }

    fetchWalletBalance();
  }, [token, logout, navigate]);

  return (
    <div style={{ maxWidth: 600, margin: "50px auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2>Wallet Dashboard</h2>
        <button 
          onClick={logout}
          style={{ 
            padding: "8px 16px", 
            backgroundColor: "#dc3545", 
            color: "white", 
            border: "none", 
            borderRadius: "4px", 
            cursor: "pointer" 
          }}
        >
          Logout
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: "20px" }}>
          <p>Loading wallet balance...</p>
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

      {!loading && !error && balance !== null && (
        <div style={{ 
          backgroundColor: "#f8f9fa", 
          padding: "20px", 
          borderRadius: "8px", 
          textAlign: "center" 
        }}>
          <h3>Current Balance</h3>
          <p style={{ fontSize: "24px", fontWeight: "bold", color: "#28a745" }}>
            ${balance.toFixed(2)}
          </p>
          
          <div style={{ marginTop: "20px", display: "flex", gap: "10px", justifyContent: "center" }}>
            <button 
              onClick={() => navigate("/transfer")}
              style={{ 
                padding: "10px 20px", 
                backgroundColor: "#007bff", 
                color: "white", 
                border: "none", 
                borderRadius: "4px", 
                cursor: "pointer" 
              }}
            >
              Transfer Money
            </button>
            <button 
              onClick={() => navigate("/transactions")}
              style={{ 
                padding: "10px 20px", 
                backgroundColor: "#6c757d", 
                color: "white", 
                border: "none", 
                borderRadius: "4px", 
                cursor: "pointer" 
              }}
            >
              View Transactions
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

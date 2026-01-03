import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import type { ApiError, FormErrors, TransferRequest } from "../types";

export default function Transfer() {
  const [toWallet, setToWallet] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    if (!toWallet.trim()) {
      newErrors.general = "Recipient wallet ID is required";
    } else if (!/^[a-zA-Z0-9]+$/.test(toWallet.trim())) {
      newErrors.general = "Wallet ID should only contain letters and numbers";
    }
    
    if (amount <= 0) {
      newErrors.general = newErrors.general 
        ? `${newErrors.general} and amount must be greater than 0` 
        : "Amount must be greater than 0";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const sendMoney = async () => {
    if (!validateForm()) {
      return;
    }

    if (!token) {
      navigate("/");
      return;
    }

    setLoading(true);
    setErrors({});
    setSuccess(false);

    try {
      const transferRequest: TransferRequest = {
        toWallet: toWallet.trim(),
        amount: Number(amount)
      };
      
      await api.post("/transfer", transferRequest);
      
      setSuccess(true);
      setToWallet("");
      setAmount(0);
      
      // Redirect to transactions after successful transfer
      setTimeout(() => {
        navigate("/transactions");
      }, 2000);
      
    } catch (err: any) {
      const apiError = err as ApiError;
      
      // Handle authentication errors
      if (apiError.response?.status === 401 || apiError.response?.status === 403) {
        logout();
        navigate("/");
        return;
      }
      
      setErrors({ 
        general: apiError.response?.data?.message || "Transfer failed. Please try again." 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: "50px auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2>Transfer Money</h2>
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

      {success && (
        <div style={{ 
          backgroundColor: "#d4edda", 
          color: "#155724", 
          padding: "12px", 
          borderRadius: "4px", 
          marginBottom: "20px" 
        }}>
          <p>Transfer successful! Redirecting to transactions...</p>
        </div>
      )}

      {errors.general && (
        <div style={{ 
          backgroundColor: "#f8d7da", 
          color: "#721c24", 
          padding: "12px", 
          borderRadius: "4px", 
          marginBottom: "20px" 
        }}>
          <p>{errors.general}</p>
        </div>
      )}

      <div style={{ 
        backgroundColor: "#f8f9fa", 
        padding: "20px", 
        borderRadius: "8px" 
      }}>
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: "block", marginBottom: 5, fontWeight: "500" }}>
            Recipient Wallet ID
          </label>
          <input
            type="text"
            placeholder="Enter recipient's wallet ID"
            value={toWallet}
            onChange={(e) => {
              setToWallet(e.target.value);
              if (errors.general) {
                setErrors({ ...errors, general: undefined });
              }
            }}
            disabled={loading || success}
            style={{ 
              width: "100%", 
              padding: "10px", 
              border: "1px solid #ccc", 
              borderRadius: "4px",
              fontSize: "14px"
            }}
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: "block", marginBottom: 5, fontWeight: "500" }}>
            Amount
          </label>
          <input
            type="number"
            placeholder="Enter amount"
            value={amount || ""}
            onChange={(e) => {
              setAmount(Number(e.target.value));
              if (errors.general) {
                setErrors({ ...errors, general: undefined });
              }
            }}
            disabled={loading || success}
            min="0"
            step="0.01"
            style={{ 
              width: "100%", 
              padding: "10px", 
              border: "1px solid #ccc", 
              borderRadius: "4px",
              fontSize: "14px"
            }}
          />
        </div>

        <button 
          onClick={sendMoney} 
          disabled={loading || success}
          style={{ 
            width: "100%", 
            padding: "12px", 
            backgroundColor: loading || success ? "#ccc" : "#28a745",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading || success ? "not-allowed" : "pointer",
            fontSize: "16px",
            fontWeight: "500"
          }}
        >
          {loading ? "Processing Transfer..." : success ? "Transfer Complete" : "Send Money"}
        </button>
      </div>
    </div>
  );
}

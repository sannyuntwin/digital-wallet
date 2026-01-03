import { useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import type { FormErrors, ApiError } from "../types";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const validateEmail = (email: string): string | undefined => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email is required";
    if (!emailRegex.test(email)) return "Please enter a valid email address";
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    const emailError = validateEmail(email);
    if (emailError) newErrors.email = emailError;
    
    if (!password) {
      newErrors.password = "Password is required";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const res = await api.post("/login", { email, password });
      login(res.data.token);
      navigate("/dashboard");
    } catch (err: any) {
      const apiError = err as ApiError;
      if (apiError.response?.data?.errors) {
        // Handle field-specific validation errors from backend
        setErrors(apiError.response.data.errors);
      } else {
        setErrors({ 
          general: apiError.response?.data?.message || "Login failed. Please check your credentials." 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "50px auto" }}>
      <h2>Login</h2>

      {errors.general && (
        <p style={{ color: "red", marginBottom: 10 }}>{errors.general}</p>
      )}

      <div style={{ marginBottom: 10 }}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) {
              setErrors({ ...errors, email: undefined });
            }
          }}
          style={{ 
            width: "100%", 
            padding: "8px", 
            marginBottom: 5,
            border: errors.email ? "1px solid red" : "1px solid #ccc"
          }}
        />
        {errors.email && <p style={{ color: "red", fontSize: "12px", margin: 0 }}>{errors.email}</p>}
      </div>

      <div style={{ marginBottom: 10 }}>
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) {
              setErrors({ ...errors, password: undefined });
            }
          }}
          style={{ 
            width: "100%", 
            padding: "8px", 
            marginBottom: 5,
            border: errors.password ? "1px solid red" : "1px solid #ccc"
          }}
        />
        {errors.password && <p style={{ color: "red", fontSize: "12px", margin: 0 }}>{errors.password}</p>}
      </div>

      <button 
        onClick={handleLogin} 
        disabled={loading}
        style={{ 
          width: "100%", 
          padding: "10px", 
          backgroundColor: loading ? "#ccc" : "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer"
        }}
      >
        {loading ? "Logging in..." : "Login"}
      </button>

      <p style={{ marginTop: 10 }}>
        Don't have an account?{" "}
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => navigate("/register")}
        >
          Register
        </span>
      </p>
    </div>
  );
}

import { useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import type { FormErrors, ApiError } from "../types";

export default function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string): string | undefined => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email is required";
    if (!emailRegex.test(email)) return "Please enter a valid email address";
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) return "Password is required";
    if (password.length < 6) return "Password must be at least 6 characters long";
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    
    const emailError = validateEmail(email);
    if (emailError) newErrors.email = emailError;
    
    const passwordError = validatePassword(password);
    if (passwordError) newErrors.password = passwordError;
    
    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await api.post("/register", {
        email,
        password,
      });

      alert("Registration successful. Please login.");
      navigate("/");
    } catch (err: any) {
      const apiError = err as ApiError;
      if (apiError.response?.data?.errors) {
        // Handle field-specific validation errors from backend
        setErrors(apiError.response.data.errors);
      } else {
        setErrors({ 
          general: apiError.response?.data?.message || "Registration failed. Please try again." 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "50px auto" }}>
      <h2>Register</h2>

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

      <div style={{ marginBottom: 10 }}>
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) {
              setErrors({ ...errors, confirmPassword: undefined });
            }
          }}
          style={{ 
            width: "100%", 
            padding: "8px", 
            marginBottom: 5,
            border: errors.confirmPassword ? "1px solid red" : "1px solid #ccc"
          }}
        />
        {errors.confirmPassword && <p style={{ color: "red", fontSize: "12px", margin: 0 }}>{errors.confirmPassword}</p>}
      </div>

      <button 
        onClick={handleRegister} 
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
        {loading ? "Registering..." : "Register"}
      </button>

      <p style={{ marginTop: 10 }}>
        Already have an account?{" "}
        <span
          style={{ color: "blue", cursor: "pointer" }}
          onClick={() => navigate("/")}
        >
          Login
        </span>
      </p>
    </div>
  );
}

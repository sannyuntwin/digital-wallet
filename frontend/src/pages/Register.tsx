import { useState } from "react";
import api from "../api/axios";
import { useI18n } from "../context/I18nContext";
import { useNavigate } from "react-router-dom";
import type { FormErrors, ApiError } from "../types";

export default function Register() {
  const navigate = useNavigate();
  const { t } = useI18n();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateEmail = (email: string): string | undefined => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return t("register.validation.emailRequired");
    if (!emailRegex.test(email)) return t("register.validation.emailInvalid");
  };

  const validatePassword = (password: string): string | undefined => {
    if (!password) return t("register.validation.passwordRequired");
    if (password.length < 6) return t("register.validation.passwordMin");
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    const emailError = validateEmail(email);
    if (emailError) newErrors.email = emailError;

    const passwordError = validatePassword(password);
    if (passwordError) newErrors.password = passwordError;

    if (!confirmPassword) {
      newErrors.confirmPassword = t("register.validation.confirmRequired");
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = t("register.validation.confirmMismatch");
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
      await api.post("/auth/register", {
        email,
        password,
      });

      alert(t("register.successAlert"));
      navigate("/login");
    } catch (err: any) {
      const apiError = err as ApiError;
      if (apiError.response?.data?.errors) {
        setErrors(apiError.response.data.errors);
      } else {
        setErrors({
          general: apiError.response?.data?.message || t("register.errors.failed")
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleRegister();
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-background">
        <div className="floating-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
        </div>
      </div>

      <div className="auth-card">
        <div className="auth-header">
          <div className="logo">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="40" rx="12" fill="url(#gradient)" />
              <path d="M20 8C14.48 8 10 12.48 10 18C10 23.52 14.48 28 20 28C25.52 28 30 23.52 30 18C30 12.48 25.52 8 20 8ZM20 10C24.42 10 28 13.58 28 18C28 22.42 24.42 26 20 26C15.58 26 12 22.42 12 18C12 13.58 15.58 10 20 10ZM18 14H22V18H18V14ZM16 20H24V22H16V20Z" fill="white" />
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#667eea" />
                  <stop offset="1" stopColor="#764ba2" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1>{t("register.title")}</h1>
          <p>{t("register.subtitle")}</p>
        </div>

        {errors.general && (
          <div className="error-message">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 0C3.58 0 0 3.58 0 8C0 12.42 3.58 16 8 16C12.42 16 16 12.42 16 8C16 3.58 12.42 0 8 0ZM7 3H9V7H7V3ZM7 9H9V11H7V9Z" fill="currentColor" />
            </svg>
            {errors.general}
          </div>
        )}

        <div className="auth-form">
          <div className="input-group">
            <label htmlFor="email">{t("register.emailLabel")}</label>
            <div className="input-wrapper">
              <input
                id="email"
                type="email"
                placeholder={t("register.emailPlaceholder")}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) {
                    setErrors({ ...errors, email: undefined });
                  }
                }}
                onKeyPress={handleKeyPress}
                className={`auth-input ${errors.email ? 'error' : ''}`}
              />
              <div className="input-icon">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M2.5 5H17.5V15H2.5V5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M2.5 7L10 12.5L17.5 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="input-group">
            <label htmlFor="password">{t("register.passwordLabel")}</label>
            <div className="input-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={t("register.passwordPlaceholder")}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors({ ...errors, password: undefined });
                  }
                }}
                onKeyPress={handleKeyPress}
                className={`auth-input ${errors.password ? 'error' : ''}`}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M3.28 2.22L17.78 16.72L16.72 17.78L2.22 3.28L3.28 2.22Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M1 10C1 10 4 1 10 1C16 1 19 10 19 10C19 10 16 19 10 19C4 19 1 10 1 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M1 10C1 10 4 1 10 1C16 1 19 10 19 10C19 10 16 19 10 19C4 19 1 10 1 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                )}
              </button>
            </div>
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="input-group">
            <label htmlFor="confirmPassword">{t("register.confirmPasswordLabel")}</label>
            <div className="input-wrapper">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder={t("register.confirmPasswordPlaceholder")}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) {
                    setErrors({ ...errors, confirmPassword: undefined });
                  }
                }}
                onKeyPress={handleKeyPress}
                className={`auth-input ${errors.confirmPassword ? 'error' : ''}`}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M3.28 2.22L17.78 16.72L16.72 17.78L2.22 3.28L3.28 2.22Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M1 10C1 10 4 1 10 1C16 1 19 10 19 10C19 10 16 19 10 19C4 19 1 10 1 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M1 10C1 10 4 1 10 1C16 1 19 10 19 10C19 10 16 19 10 19C4 19 1 10 1 10Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                )}
              </button>
            </div>
            {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}
          </div>

          <button
            onClick={handleRegister}
            disabled={loading}
            className={`auth-button ${loading ? 'loading' : ''}`}
          >
            {loading ? (
              <>
                <div className="spinner"></div>
                {t("register.creatingAccount")}
              </>
            ) : (
              t("register.createAccount")
            )}
          </button>
        </div>

        <div className="auth-footer">
          <p>
            {t("register.alreadyHaveAccount")}{" "}
            <button
              className="link-button"
              onClick={() => navigate("/login")}
            >
              {t("register.signIn")}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

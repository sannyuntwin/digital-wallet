import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/I18nContext";
import type { ApiError } from "../types";

export default function Home() {
  const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";
  const { token, login } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDemoEnter = async () => {
    setDemoLoading(true);
    setError(null);

    try {
      const res = await api.post("/auth/login", {
        email: "user@example.com",
        password: "user123456",
      });
      login(res.data.token);
      navigate("/dashboard");
    } catch (err: any) {
      const apiError = err as ApiError;
      setError(apiError.response?.data?.message || t("home.demoUnavailable"));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <main className="home-page">
      <section className="home-hero">
        <p className="home-kicker">{t("home.kicker")}</p>
        <h1>{t("home.title")}</h1>
        <p>{t("home.description")}</p>

        <div className="home-cta">
          {token ? (
            <button className="home-btn home-btn-primary" onClick={() => navigate("/dashboard")}>
              {t("home.goDashboard")}
            </button>
          ) : (
            <>
              <button className="home-btn home-btn-primary" onClick={() => navigate("/login")}>
                {t("home.login")}
              </button>
              <button className="home-btn home-btn-outline" onClick={() => navigate("/register")}>
                {t("home.createAccount")}
              </button>
              <button
                className="home-btn home-btn-demo"
                onClick={handleDemoEnter}
                disabled={demoLoading}
              >
                {demoLoading ? t("home.openingDemo") : t("home.tryDemo")}
              </button>
            </>
          )}
        </div>

        {!token && (
          <p className="home-demo-note">
            {DEMO_MODE ? t("home.demoModeActive") : t("home.demoAvailable")}
          </p>
        )}

        {error && <p className="home-demo-error">{error}</p>}
      </section>

      <section className="home-market-strip">
        <article className="home-market-card">
          <p>{t("home.marketCard1Label")}</p>
          <strong>4,743.280</strong>
          <span className="is-down">-0.14%</span>
        </article>
        <article className="home-market-card">
          <p>{t("home.marketCard2Label")}</p>
          <strong>1,982.41</strong>
          <span className="is-up">+1.67%</span>
        </article>
        <article className="home-market-card">
          <p>{t("home.marketCard3Label")}</p>
          <strong>$221,379.08</strong>
          <span className="is-up">+12.5%</span>
        </article>
      </section>

      <section className="home-features">
        <article>
          <h3>{t("home.feature1Title")}</h3>
          <p>{t("home.feature1Text")}</p>
        </article>
        <article>
          <h3>{t("home.feature2Title")}</h3>
          <p>{t("home.feature2Text")}</p>
        </article>
        <article>
          <h3>{t("home.feature3Title")}</h3>
          <p>{t("home.feature3Text")}</p>
        </article>
      </section>
    </main>
  );
}

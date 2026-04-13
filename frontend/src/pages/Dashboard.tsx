import { useEffect, useState } from "react";
import { walletApi } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useI18n } from "../context/I18nContext";
import { useNavigate } from "react-router-dom";
import type { ApiError, WalletResponse } from "../types";

type GoldPoint = {
  timestamp: number;
  price: number;
};

type GoldChartRange = {
  id: string;
  labelKey: string;
  points: number;
};

const GOLD_REFRESH_MS = 10000;
const MAX_GOLD_POINTS = 240;
const SEED_POINT_COUNT = 180;
const CHART_RANGES: GoldChartRange[] = [
  { id: "1D", labelKey: "dashboard.ranges.1d", points: 28 },
  { id: "5D", labelKey: "dashboard.ranges.5d", points: 56 },
  { id: "1M", labelKey: "dashboard.ranges.1m", points: 84 },
  { id: "6M", labelKey: "dashboard.ranges.6m", points: 112 },
  { id: "YTD", labelKey: "dashboard.ranges.ytd", points: 140 },
  { id: "1Y", labelKey: "dashboard.ranges.1y", points: 168 },
  { id: "5Y", labelKey: "dashboard.ranges.5y", points: 196 },
  { id: "10Y", labelKey: "dashboard.ranges.10y", points: 220 },
  { id: "ALL", labelKey: "dashboard.ranges.all", points: MAX_GOLD_POINTS },
];

async function fetchLiveGoldPriceUsd(): Promise<number> {
  const providers: Array<() => Promise<number>> = [
    async () => {
      const primaryResponse = await fetch("https://api.gold-api.com/price/XAU", {
        cache: "no-store",
      });

      if (!primaryResponse.ok) {
        throw new Error("Primary gold price API is unavailable");
      }

      const primaryData = (await primaryResponse.json()) as { price?: number };
      if (typeof primaryData.price === "number" && Number.isFinite(primaryData.price)) {
        return primaryData.price;
      }

      throw new Error("Primary gold price response was invalid");
    },
    async () => {
      const fallbackResponse = await fetch("https://api.metals.live/v1/spot/gold", {
        cache: "no-store",
      });

      if (!fallbackResponse.ok) {
        throw new Error("Fallback gold price API is unavailable");
      }

      const fallbackData = (await fallbackResponse.json()) as unknown;
      if (!Array.isArray(fallbackData) || fallbackData.length === 0) {
        throw new Error("Fallback gold price response was invalid");
      }

      const latest = fallbackData[fallbackData.length - 1];
      if (Array.isArray(latest) && typeof latest[1] === "number" && Number.isFinite(latest[1])) {
        return latest[1];
      }

      if (typeof latest === "object" && latest !== null) {
        const maybeGoldPrice = (latest as Record<string, unknown>).gold;
        if (typeof maybeGoldPrice === "number" && Number.isFinite(maybeGoldPrice)) {
          return maybeGoldPrice;
        }
      }

      throw new Error("Fallback gold price format was not recognized");
    },
  ];

  let lastError: unknown = null;

  for (const provider of providers) {
    try {
      return await provider();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error("All gold price providers failed");
}

function formatPrice(value: number): string {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });
}

function formatUsd(value: number): string {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function generateSeedPoints(latestPrice: number): GoldPoint[] {
  const points: GoldPoint[] = [];
  const now = Date.now();
  let rolling = latestPrice - (Math.random() * 24 + 12);

  for (let index = SEED_POINT_COUNT; index > 0; index -= 1) {
    const volatility = 2 + Math.random() * 3.2;
    const drift = (Math.random() - 0.47) * volatility;
    rolling = Math.max(1, rolling + drift);

    points.push({
      timestamp: now - index * GOLD_REFRESH_MS,
      price: Number(rolling.toFixed(3)),
    });
  }

  const correction = latestPrice - points[points.length - 1].price;
  for (let index = 0; index < points.length; index += 1) {
    const weight = (index + 1) / points.length;
    points[index].price = Number((points[index].price + correction * weight).toFixed(3));
  }

  return points;
}

export default function Dashboard() {
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [goldPoints, setGoldPoints] = useState<GoldPoint[]>([]);
  const [goldLoading, setGoldLoading] = useState(true);
  const [goldError, setGoldError] = useState<string | null>(null);
  const [selectedRangeId, setSelectedRangeId] = useState("1D");
  const { token, user, logout } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const selectedRange = CHART_RANGES.find((range) => range.id === selectedRangeId) ?? CHART_RANGES[0];
  const scopedPoints =
    selectedRange.id === "ALL" ? goldPoints : goldPoints.slice(-Math.min(selectedRange.points, goldPoints.length));
  const displayedPoints = scopedPoints.length >= 2 ? scopedPoints : goldPoints;

  const latestGoldPoint = goldPoints[goldPoints.length - 1] ?? null;
  const previousGoldPoint = goldPoints.length > 1 ? goldPoints[goldPoints.length - 2] : null;
  const goldDelta = latestGoldPoint && previousGoldPoint ? latestGoldPoint.price - previousGoldPoint.price : 0;
  const goldDeltaPercentage =
    latestGoldPoint && previousGoldPoint ? (goldDelta / previousGoldPoint.price) * 100 : 0;
  const deltaTone = goldDelta > 0 ? "is-up" : goldDelta < 0 ? "is-down" : "is-flat";
  const suggestedWager = Math.max((balance ?? 0) * 0.1, 1);
  const projectedPayout = suggestedWager * 10;

  const prices = displayedPoints.map((point) => point.price);
  const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 0;
  const axisPadding = Math.max((maxPrice - minPrice) * 0.16, 1);
  const chartFloor = minPrice - axisPadding;
  const chartCeiling = maxPrice + axisPadding;
  const chartRange = chartCeiling - chartFloor || 1;

  const chartCoordinates = (() => {
    if (displayedPoints.length === 0) {
      return [] as Array<{ x: number; y: number }>;
    }

    const denominator = Math.max(displayedPoints.length - 1, 1);

    return displayedPoints.map((point, index) => {
      const x = (index / denominator) * 100;
      const y = 100 - ((point.price - chartFloor) / chartRange) * 100;
      return { x, y };
    });
  })();

  const yTicks = Array.from({ length: 5 }, (_, index) => chartCeiling - (chartRange / 4) * index);
  const xTicks = Array.from({ length: 8 }, (_, index) => {
    if (displayedPoints.length === 0) {
      return "--:--";
    }

    const pointIndex = Math.round((index / 7) * (displayedPoints.length - 1));
    return new Date(displayedPoints[pointIndex].timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  });

  const rangePerformance = CHART_RANGES.map((range) => {
    const rangePoints =
      range.id === "ALL" ? goldPoints : goldPoints.slice(-Math.min(range.points, goldPoints.length));

    if (rangePoints.length < 2) {
      return { rangeId: range.id, percent: null as number | null };
    }

    const firstPrice = rangePoints[0].price;
    const lastPrice = rangePoints[rangePoints.length - 1].price;

    if (firstPrice === 0) {
      return { rangeId: range.id, percent: null as number | null };
    }

    return {
      rangeId: range.id,
      percent: ((lastPrice - firstPrice) / firstPrice) * 100,
    };
  });

  const chartLinePath = chartCoordinates
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
    .join(" ");

  const chartAreaPath =
    chartCoordinates.length > 0
      ? `${chartLinePath} L ${chartCoordinates[chartCoordinates.length - 1].x} 100 L ${chartCoordinates[0].x} 100 Z`
      : "";

  useEffect(() => {
    const fetchWalletBalance = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        setError(null);

        const response = await walletApi.get<WalletResponse>(`/wallet/${user.id}`);
        setBalance(response.data.balance);
      } catch (err: any) {
        const apiError = err as ApiError;

        if (apiError.response?.status === 404) {
          // Wallet doesn't exist? Create one!
          try {
            const createRes = await walletApi.post("/wallet", { userId: user.id });
            setBalance(createRes.data.balance);
            return;
          } catch (createErr) {
            console.error("Failed to auto-create wallet", createErr);
          }
        }

        // Handle authentication errors
        if (apiError.response?.status === 401 || apiError.response?.status === 403) {
          logout();
          navigate("/login");
          return;
        }

        setError(apiError.response?.data?.message || t("dashboard.couldNotLoad"));
      } finally {
        setLoading(false);
      }
    };

    // Check if user is authenticated
    if (!token) {
      navigate("/login");
      return;
    }

    if (user) {
      fetchWalletBalance();
    }
  }, [token, user, logout, navigate, t]);

  useEffect(() => {
    let isMounted = true;

    const fetchGold = async () => {
      try {
        const price = await fetchLiveGoldPriceUsd();

        if (!isMounted) {
          return;
        }

        const nextPoint: GoldPoint = { timestamp: Date.now(), price };
        setGoldPoints((prev) => {
          if (prev.length === 0) {
            return [...generateSeedPoints(price), nextPoint].slice(-MAX_GOLD_POINTS);
          }

          return [...prev, nextPoint].slice(-MAX_GOLD_POINTS);
        });
        setGoldError(null);
      } catch {
        if (!isMounted) {
          return;
        }

        setGoldError(t("dashboard.goldPriceError"));
      } finally {
        if (isMounted) {
          setGoldLoading(false);
        }
      }
    };

    void fetchGold();
    const intervalId = window.setInterval(() => {
      void fetchGold();
    }, GOLD_REFRESH_MS);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [t]);

  return (
    <main className="dashboard-page">
      <div className="dashboard-glow dashboard-glow-left" />
      <div className="dashboard-glow dashboard-glow-right" />

      <section className="dashboard-shell">
        {loading && (
          <section className="dashboard-loading-card">
            <div className="dashboard-loader" />
            <p>{t("dashboard.loadingWalletBalance")}</p>
          </section>
        )}

        {error && (
          <section className="dashboard-error-card">
            <h3>{t("dashboard.couldNotLoad")}</h3>
            <p>{error}</p>
            <button className="dashboard-btn dashboard-btn-danger" onClick={() => window.location.reload()}>
              {t("dashboard.retry")}
            </button>
          </section>
        )}

        {!loading && !error && balance !== null && (
          <section className="trade-layout">
            <aside className="trade-sidebar">
              <div className="trade-balance-widget">
                <p>{t("dashboard.walletBalance")}</p>
                <strong>${formatUsd(balance)}</strong>
                <span>{user?.email}</span>
              </div>

              <div className="trade-search-box">
                <input type="text" placeholder={t("dashboard.searchMarkets")} aria-label={t("dashboard.searchMarkets")} />
              </div>

              <nav className="trade-menu">
                <button type="button" className="trade-menu-item is-active" onClick={() => navigate("/dashboard")}>
                  {t("dashboard.trading")}
                </button>
                <button type="button" className="trade-menu-item" onClick={() => navigate("/deposit")}>
                  {t("dashboard.deposit")}
                </button>
                <button type="button" className="trade-menu-item" onClick={() => navigate("/withdraw")}>
                  {t("dashboard.withdraw")}
                </button>
                <button type="button" className="trade-menu-item" onClick={() => navigate("/transactions")}>
                  {t("dashboard.history")}
                </button>
              </nav>
            </aside>

            <div className="trade-main-column">
              <article className="dashboard-gold-card">
                <div className="dashboard-gold-header-row">
                  <div>
                    <div className="dashboard-gold-ticker">
                      <span className="dashboard-gold-icon">AU</span>
                      <span className="dashboard-gold-symbol">XAUUSD</span>
                      <p className="dashboard-gold-quote">
                        {latestGoldPoint ? formatPrice(latestGoldPoint.price) : "--"}
                        <small>USD</small>
                      </p>
                      <span className={`dashboard-gold-quote-change ${deltaTone}`}>
                        {latestGoldPoint && previousGoldPoint
                          ? `${goldDelta >= 0 ? "+" : ""}${formatPrice(goldDelta)} ${goldDeltaPercentage >= 0 ? "+" : ""}${goldDeltaPercentage.toFixed(2)}%`
                          : t("dashboard.waitingLive")}
                      </span>
                    </div>
                    <p className="dashboard-gold-update">
                      {t("dashboard.lastUpdate")}{" "}
                      {latestGoldPoint
                        ? new Date(latestGoldPoint.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit",
                          })
                        : "--:--:--"}{" "}
                      · {t("dashboard.refreshEvery10s")}
                    </p>
                  </div>

                  <button type="button" className="dashboard-gold-full-btn">
                    {t("dashboard.fullChart")}
                  </button>
                </div>

                {goldLoading && <p className="dashboard-gold-info">{t("dashboard.loadingGoldPrice")}</p>}

                {goldError && <p className="dashboard-gold-error">{goldError}</p>}

                {!goldLoading && chartCoordinates.length > 1 && (
                  <>
                    <div className="dashboard-tv-layout">
                      <div className="dashboard-tv-canvas-wrap">
                        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="dashboard-tv-chart">
                          <defs>
                            <linearGradient id="goldChartAreaGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="rgba(30, 248, 163, 0.3)" />
                              <stop offset="100%" stopColor="rgba(30, 248, 163, 0.02)" />
                            </linearGradient>
                          </defs>

                          {yTicks.map((tick) => {
                            const y = 100 - ((tick - chartFloor) / chartRange) * 100;
                            return (
                              <line
                                key={`grid-${tick.toFixed(4)}`}
                                x1="0"
                                y1={y}
                                x2="100"
                                y2={y}
                                className="dashboard-tv-grid-line"
                              />
                            );
                          })}

                          <path d={chartAreaPath} className="dashboard-tv-area" />
                          <path d={chartLinePath} className="dashboard-tv-line" />
                          <circle
                            cx={chartCoordinates[chartCoordinates.length - 1].x}
                            cy={chartCoordinates[chartCoordinates.length - 1].y}
                            r="0.9"
                            className="dashboard-tv-last-point"
                          />
                        </svg>

                        <div className="dashboard-tv-xaxis">
                          {xTicks.map((label, index) => (
                            <span key={`${label}-${index}`}>{label}</span>
                          ))}
                        </div>
                      </div>

                      <div className="dashboard-tv-yaxis">
                        {yTicks.map((tick) => (
                          <span key={`y-${tick.toFixed(4)}`}>{formatPrice(tick)}</span>
                        ))}
                      </div>
                    </div>

                    <div className="dashboard-range-strip">
                      {CHART_RANGES.map((range) => {
                        const rangeStat = rangePerformance.find((item) => item.rangeId === range.id);
                        const percent = rangeStat?.percent ?? null;
                        const toneClass =
                          percent === null
                            ? "is-flat"
                            : percent > 0
                              ? "is-up"
                              : percent < 0
                                ? "is-down"
                                : "is-flat";

                        return (
                          <button
                            type="button"
                            key={range.id}
                            onClick={() => setSelectedRangeId(range.id)}
                            className={`dashboard-range-btn ${selectedRangeId === range.id ? "is-active" : ""}`}
                          >
                            <span className="dashboard-range-label">{t(range.labelKey)}</span>
                            <span className={`dashboard-range-change ${toneClass}`}>
                              {percent === null ? "--" : `${percent >= 0 ? "+" : ""}${percent.toFixed(2)}%`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
              </article>

              <section className="trade-bottom-board">
                <div className="trade-bottom-head">
                  <h3>{t("dashboard.positionSnapshot")}</h3>
                  <button
                    type="button"
                    className="dashboard-btn dashboard-btn-secondary"
                    onClick={() => navigate("/transactions")}
                  >
                    {t("dashboard.viewTransactions")}
                  </button>
                </div>
                <div className="trade-bottom-grid">
                  <article className="trade-mini-card">
                    <span>{t("dashboard.availableCapital")}</span>
                    <strong>${formatUsd(balance)}</strong>
                  </article>
                  <article className="trade-mini-card">
                    <span>{t("dashboard.projectedPayout")}</span>
                    <strong>${formatUsd(projectedPayout)}</strong>
                  </article>
                  <article className="trade-mini-card">
                    <span>{t("dashboard.goldMomentum")}</span>
                    <strong className={deltaTone}>
                      {goldDeltaPercentage >= 0 ? "+" : ""}
                      {goldDeltaPercentage.toFixed(2)}%
                    </strong>
                  </article>
                </div>
              </section>
            </div>

            <aside className="trade-action-panel">
              <div className="trade-panel-toggle">
                <button type="button" className="is-active">
                  {t("dashboard.manual")}
                </button>
                <button type="button">{t("dashboard.auto")}</button>
              </div>

              <p className="trade-panel-label">{t("dashboard.willGoldMove")}</p>
              <div className="trade-direction-row">
                <button type="button" className="trade-direction-down">
                  {t("dashboard.down")}
                </button>
                <button type="button" className="trade-direction-up">
                  {t("dashboard.up")}
                </button>
              </div>

              <div className="trade-field-block">
                <div className="trade-field-row">
                  <span>{t("dashboard.wager")}</span>
                  <strong>${formatUsd(suggestedWager)}</strong>
                </div>
                <div className="trade-field-row">
                  <span>{t("dashboard.payoutMultiplier")}</span>
                  <strong>x10.00</strong>
                </div>
                <div className="trade-field-row">
                  <span>{t("dashboard.projectedPayout")}</span>
                  <strong>${formatUsd(projectedPayout)}</strong>
                </div>
              </div>

              <div className="trade-panel-actions">
                <button className="dashboard-btn dashboard-btn-primary" onClick={() => navigate("/deposit")}>
                  {t("dashboard.deposit")}
                </button>
                <button className="dashboard-btn dashboard-btn-danger" onClick={() => navigate("/withdraw")}>
                  {t("dashboard.withdraw")}
                </button>
                <button className="dashboard-btn dashboard-btn-secondary" onClick={() => navigate("/transactions")}>
                  {t("dashboard.history")}
                </button>
                <button className="dashboard-btn dashboard-btn-ghost" onClick={logout}>
                  {t("nav.logout")}
                </button>
              </div>
            </aside>
          </section>
        )}
      </section>
    </main>
  );
}

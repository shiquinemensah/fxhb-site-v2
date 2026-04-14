import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Signals.css";

import PageBackButton from "../../components/PageBackButton/PageBackButton";
import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import { resolveSubscriptionTier } from "../../utils/access";
import { fetchBtcActivity } from "../../utils/marketApi";
import { getOwnerSignals, subscribeOwnerContent } from "../../utils/contentStore";

const TF = ["5M", "15M", "1H", "4H", "1D"];

const SIGNAL_PURCHASE_HISTORY = [
  { name: "Premium BTC Breakout Pack", date: "26 Mar 2026", price: "$49", status: "Purchased" },
  { name: "Weekly Forex Premium Signals", date: "22 Mar 2026", price: "$29", status: "Purchased" },
  { name: "Free Daily Signals", date: "Active", price: "$0", status: "Included" },
];

const TRADE_HISTORY = [
  { pair: "ETH/USDT", direction: "Buy", resultPct: 4.2, entry: 2476, exit: 2580, pl: 3903 },
  { pair: "ADA/USDT", direction: "Short", resultPct: -2.5, entry: 0.62, exit: 0.635, pl: -415 },
  { pair: "BNB/USDT", direction: "Buy", resultPct: 6.0, entry: 335, exit: 355, pl: 1220 },
];

const NEWS_ITEMS = [
  { title: "Bitcoin nears key resistance level", access: "free" },
  { title: "Ethereum rebound expected after volume expansion", access: "free" },
  { title: "Owner note: CPI release may delay premium entries", access: "premium" },
];

const UPCOMING = [
  { pair: "LTC/USDT", signal: "Buy", status: "Pending", access: "free" },
  { pair: "XRP/USDT", signal: "Short", status: "Pending", access: "premium" },
  { pair: "SOL/USDT", signal: "Buy", status: "Queued", access: "premium" },
];

export default function Signals() {
  const pageRef = useRef(null);
  const { session } = useAuth();
  const [ownerSignals, setOwnerSignals] = useState(() => getOwnerSignals());
  const [toast, setToast] = useState(null);
  const [signalFocus, setSignalFocus] = useState(false);
  const [btcActivity, setBtcActivity] = useState(null);
  const [marketError, setMarketError] = useState("");

  const tier = useMemo(() => resolveSubscriptionTier(session), [session]);
  const isBasic = tier === "basic";
  const [tf, setTf] = useState("4H");

  usePremiumMotion(pageRef);

  useEffect(() => subscribeOwnerContent(() => setOwnerSignals(getOwnerSignals())), []);

  useEffect(() => {
    let active = true;

    async function loadMarketSentiment() {
      try {
        const data = await fetchBtcActivity();
        if (!active) return;
        setBtcActivity(data);
        setMarketError("");
      } catch (error) {
        if (!active) return;
        setMarketError(error?.message || "Could not load live sentiment.");
      }
    }

    loadMarketSentiment();
    const timer = window.setInterval(loadMarketSentiment, 20000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const publishedSignals = useMemo(
    () => ownerSignals.filter((signal) => signal.published !== false),
    [ownerSignals]
  );

  const visibleSignals = useMemo(
    () => publishedSignals.filter((signal) => !isBasic || signal.access === "free"),
    [isBasic, publishedSignals]
  );

  const [selectedId, setSelectedId] = useState(visibleSignals[0]?.id || publishedSignals[0]?.id || "");

  const active = useMemo(
    () => visibleSignals.find((signal) => signal.id === selectedId) || visibleSignals[0],
    [selectedId, visibleSignals]
  );

  const purchaseHistory = useMemo(
    () =>
      isBasic
        ? SIGNAL_PURCHASE_HISTORY.filter((item) => item.price === "$0")
        : SIGNAL_PURCHASE_HISTORY,
    [isBasic]
  );

  const newsItems = useMemo(
    () => NEWS_ITEMS.filter((item) => !isBasic || item.access === "free"),
    [isBasic]
  );

  const upcomingSignals = useMemo(
    () => UPCOMING.filter((item) => !isBasic || item.access === "free"),
    [isBasic]
  );

  const kpis = useMemo(() => {
    const dailySignals = publishedSignals.length;
    const visibleCount = visibleSignals.length;
    const access = isBasic ? "Free signals only" : "All signals";
    return { dailySignals, visibleCount, access };
  }, [isBasic, publishedSignals.length, visibleSignals.length]);

  const marketSentiment = useMemo(() => deriveSentiment(btcActivity), [btcActivity]);

  function notify(message) {
    setToast(message);
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2200);
  }

  function onDetails() {
    const el = document.getElementById("signalOverview");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onViewSignal(signalId) {
    setSelectedId(signalId);
    setSignalFocus(false);
    window.requestAnimationFrame(() => setSignalFocus(true));
    window.setTimeout(() => setSignalFocus(false), 1500);
    const el = document.getElementById("currentSignalCard");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--signalsMock pgShell" ref={pageRef}>
        <div className="sg2BackBar">
          <PageBackButton fallback="/dashboard" label="Back to dashboard" />
        </div>

        <section className="sg2Top">
          <div className="sg2Kpis">
            <div className="sg2Kpi pgCard" data-premium-card>
              <div className="sg2KpiLabel">Daily Signals Added</div>
              <div className="sg2KpiValue">{kpis.dailySignals}</div>
              <div className="sg2KpiSub">Published by owner</div>
            </div>

            <div className="sg2Kpi pgCard" data-premium-card>
              <div className="sg2KpiLabel">Signals You Can See</div>
              <div className="sg2KpiValue">{kpis.visibleCount}</div>
              <div className="sg2KpiSub">{kpis.access}</div>
            </div>

            <div className="sg2Kpi pgCard" data-premium-card>
              <div className="sg2KpiLabel">Membership</div>
              <div className="sg2KpiValue">{isBasic ? "Basic" : "Premium"}</div>
              <div className="sg2KpiSub">{active?.symbol || "No active signal"}</div>
            </div>
          </div>

          <div className="sg2Tf pgHero" data-premium-hero>
            <span className="sg2TfLabel">Timeframe:</span>
            <div className="sg2TfPills">
              {TF.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`sg2TfBtn ${tf === t ? "active" : ""}`}
                  onClick={() => setTf(t)}
                >
                  {t}
                </button>
              ))}
            </div>

            <button className="sg2GhostBtn" type="button" onClick={() => notify("Owner feed refreshed")}>
              FXHB Feed
            </button>
            {isBasic ? (
              <Link className="sg2GhostBtn sg2GhostBtn--link" to="/upgrade">
                Upgrade
              </Link>
            ) : (
              <button className="sg2GhostBtn" type="button" onClick={() => notify("Alerts opened")}>
                Alerts
              </button>
            )}
          </div>
        </section>

        <section className="sg2Grid">
          <div
            className={`tvPanel sg2Panel pgCard ${signalFocus ? "pgFocus" : ""}`}
            data-premium-card
            id="currentSignalCard"
          >
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Current Signal card</h3>
              <span className="tvHint">{active ? (active.access === "free" ? "Free" : "Premium") : "Waiting"}</span>
            </div>

            {active ? (
              <div className="sg2Current">
                <div className="sg2CurrentTop">
                  <div>
                    <div className="sg2Pair">{active.symbol}</div>
                    <div className="sg2CurrentMeta">
                      FXHB post {active.publishedAt} • {active.market} • {active.timeframe}
                    </div>
                  </div>
                  <span className={`sg2Side ${active.side === "BUY" || active.side === "LONG" ? "buy" : "sell"}`}>
                    {active.side === "LONG" ? "BUY" : active.side}
                  </span>
                </div>

                <div className="sg2Levels">
                  <div className="sg2LevelRow">
                    <span>Entry</span>
                    <b>{fmt(active.entry)}</b>
                  </div>
                  <div className="sg2LevelRow">
                    <span>Take Profit</span>
                    <b>{active.tps.map((x) => fmt(x)).join(" • ")}</b>
                  </div>
                  <div className="sg2LevelRow">
                    <span>Stop Loss</span>
                    <b>{fmt(active.stop)}</b>
                  </div>
                  <div className="sg2LevelRow">
                    <span>Signal Strength</span>
                    <b>{active.strength}</b>
                  </div>
                  <div className="sg2LevelRow">
                    <span>Confidence</span>
                    <b>{active.confidence}%</b>
                  </div>
                </div>

                <div className="sg2Btns">
                  <button className="sg2Secondary" type="button" onClick={onDetails}>
                    Details
                  </button>
                </div>

                <div className="sg2Switch">
                  <div className="sg2SwitchTitle">Quick switch</div>
                  <div className="sg2SwitchList">
                    {visibleSignals.map((signal) => (
                      <button
                        key={signal.id}
                        type="button"
                        className={`sg2SwitchItem pgCard ${signal.id === active.id ? "active" : ""}`}
                        onClick={() => setSelectedId(signal.id)}
                      >
                        <span>{signal.symbol}</span>
                        <span className="sg2Muted">{signal.timeframe}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="sg2EmptyState">
                <strong>No signals available right now</strong>
                <span>
                  {isBasic
                    ? "No free published signals are available for Basic members yet."
                    : "The FXHB has not published any signals yet."}
                </span>
              </div>
            )}
          </div>

          <div className="tvPanel sg2Panel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Daily Signals</h3>
              <span className="tvHint">Added by FXHB</span>
            </div>

            <div className="sg2DailyList">
              {publishedSignals.map((signal) => {
                const locked = isBasic && signal.access === "premium";

                return (
                  <div
                    className={`sg2DailyRow pgCard ${locked ? "locked" : ""} ${signal.id === active?.id ? "active" : ""}`}
                    key={signal.id}
                  >
                    <div>
                      <strong>{signal.symbol}</strong>
                      <span>
                        {signal.publishedAt} • Entry {fmt(signal.entry)} • {signal.ownerNote}
                      </span>
                    </div>
                    <div className="sg2DailyRowRight">
                      <span className={`sg2AccessBadge ${signal.access}`}>{signal.access}</span>
                      {locked ? (
                        <div className="sg2LockOverlay">
                          <span>Upgrade to unlock this signal</span>
                          <Link className="sg2Secondary sg2Secondary--small sg2Secondary--link" to="/upgrade">
                            Upgrade
                          </Link>
                        </div>
                      ) : (
                        <button
                          className="sg2Secondary sg2Secondary--small"
                          type="button"
                          onClick={() => onViewSignal(signal.id)}
                        >
                          View
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tvPanel sg2Panel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Signal Purchase History</h3>
              <span className="tvHint">{isBasic ? "Free only" : "All purchases"}</span>
            </div>

            <div className="sg2PurchaseList">
              {purchaseHistory.map((item) => (
                <div className="sg2PurchaseRow pgCard" key={`${item.name}-${item.date}`}>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.date}</span>
                  </div>
                  <div className="sg2PurchaseRowRight">
                    <strong>{item.price}</strong>
                    <span className="sg2Badge">{item.status}</span>
                  </div>
                </div>
              ))}

              {isBasic ? (
                <div className="sg2LockedNote">
                  Premium signal purchases and history become available after upgrade.
                </div>
              ) : null}
            </div>
          </div>

          <div className="tvPanel sg2Panel pgCard" data-premium-card id="signalOverview">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Signal Overview</h3>
              <span className="tvHint">Plan</span>
            </div>

            <div className="sg2Overview">
              {!active ? (
                <div className="sg2EmptyState">
                  <strong>Signal overview unavailable</strong>
                  <span>Once a visible signal is published, its entry, targets, and thesis will appear here.</span>
                </div>
              ) : (
                <>
              <div className="sg2OverviewRow">
                <span>Signal Type</span>
                <b className={active.side === "BUY" ? "tvUp" : "tvDown"}>
                  {active.side} {active.side === "BUY" ? "↑" : "↓"}
                </b>
              </div>
              <div className="sg2OverviewRow">
                <span>Targets</span>
                <b>{active.tps.map((x, i) => `TP${i + 1}: ${fmt(x)}`).join("  •  ")}</b>
              </div>
              <div className="sg2OverviewRow">
                <span>Stop Loss</span>
                <b>{fmt(active.stop)}</b>
              </div>
              <div className="sg2OverviewRow">
                <span>Risk / Reward (TP1)</span>
                <b>{rr(active).toFixed(2)} : 1</b>
              </div>
              <div className="sg2OverviewRow">
                <span>Confidence</span>
                <b>{active.confidence}%</b>
              </div>

              <div className="sg2Thesis">
                <div className="sg2ThesisLabel">Thesis</div>
                <div className="sg2ThesisText">{active.reason}</div>
              </div>
                </>
              )}
            </div>
          </div>

          <div className="tvPanel sg2Panel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Trade History</h3>
              <span className="tvHint">Recent</span>
            </div>

            <div className="sg2TradeTable" role="table" aria-label="Trade history">
              <div className="sg2TradeHead" role="row">
                <div>Pair</div>
                <div>Direction</div>
                <div>Result</div>
                <div>Entry</div>
                <div>Exit</div>
                <div>P/L</div>
              </div>

              {TRADE_HISTORY.map((trade) => (
                <div className="sg2TradeRow" role="row" key={`${trade.pair}-${trade.entry}`}>
                  <div className="sg2TradeAsset">
                    <span className="sg2TradeFlag" aria-hidden="true">◎</span>
                    {trade.pair}
                  </div>
                  <div>
                    <span className={`sg2TradeSide ${trade.direction === "BUY" || trade.direction === "Buy" ? "buy" : "sell"}`}>
                      {trade.direction.toUpperCase()}
                    </span>
                  </div>
                  <div className={`sg2TradeValue ${trade.resultPct >= 0 ? "up" : "down"}`}>
                    {trade.resultPct >= 0 ? "+" : ""}
                    {trade.resultPct.toFixed(1)}%
                  </div>
                  <div className="sg2TradeValue">{fmt(trade.entry)}</div>
                  <div className="sg2TradeValue">{fmt(trade.exit)}</div>
                  <div className={`sg2TradeValue ${trade.pl >= 0 ? "up" : "down"}`}>
                    {trade.pl >= 0 ? "+" : ""}
                    {fmtMoney(trade.pl)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="tvPanel sg2Panel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Market Sentiment</h3>
              <span className="tvHint">Now</span>
            </div>

            <div className="sg2Sentiment">
              <SentimentGauge
                value={marketSentiment.bullish}
                label={marketSentiment.label}
                confidence={marketSentiment.confidence}
              />
              <div className="sg2SentimentSplit">
                <div className="sg2SplitRow">
                  <span className="tvUp">Bullish</span>
                  <b className="tvUp">{marketSentiment.bullish}%</b>
                </div>
                <div className="sg2SplitRow">
                  <span className="tvDown">Bearish</span>
                  <b className="tvDown">{marketSentiment.bearish}%</b>
                </div>
                <div className="sg2SplitRow">
                  <span>Bias</span>
                  <b>{marketSentiment.bias}</b>
                </div>
                <div className="sg2SplitRow">
                  <span>Live price</span>
                  <b>{btcActivity ? `$${fmt(btcActivity.lastPrice)}` : "Loading..."}</b>
                </div>
              </div>
              <div className="sg2SentimentBar" aria-hidden="true">
                <span
                  className="sg2SentimentFill"
                  style={{ width: `${marketSentiment.bullish}%` }}
                />
              </div>
              <div className="sg2SentimentNote">
                {btcActivity
                  ? `Live BTC/USDT inference from 24h change and recent order flow. Updated ${formatClock(
                      btcActivity.closeTime
                    )}.`
                  : marketError || "Loading live BTC market data now."}
              </div>
            </div>
          </div>

          <div className="tvPanel sg2Panel sg2Span2 pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">News</h3>
              <span className="tvHint">{isBasic ? "Free news" : "All updates"}</span>
            </div>

            <div className="sg2News">
              {newsItems.map((item) => (
                <div className="sg2NewsRow" key={item.title}>
                  <span className="sg2Dot" aria-hidden="true">●</span>
                  <span>{item.title}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="tvPanel sg2Panel sg2Span1 pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Upcoming Signals</h3>
              <span className="tvHint">{isBasic ? "Free queue" : "Full queue"}</span>
            </div>

            <div className="sg2Upcoming">
              <div className="sg2UpcomingHead">
                <span>Pair</span>
                <span>Signal</span>
                <span>Status</span>
              </div>

              {upcomingSignals.map((signal) => (
                <div className="sg2UpcomingRow" key={signal.pair}>
                  <span>{signal.pair}</span>
                  <span className={signal.signal === "BUY" ? "tvUp" : "tvDown"}>{signal.signal}</span>
                  <span className="sg2Badge">{signal.status}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      {toast && <div className="sg2Toast">{toast}</div>}
    </div>
  );
}

function SentimentGauge({ value = 65, label = "Bullish", confidence = "Moderate" }) {
  const clamped = Math.max(0, Math.min(100, value));
  const deg = (clamped / 100) * 180;

  return (
    <div className="sg2Gauge">
      <div className="sg2GaugeArc" style={{ "--sg2-needle-rotation": `${deg}deg` }}>
        <div className="sg2GaugeNeedle" style={{ transform: `rotate(${deg}deg)` }} />
        <div className="sg2GaugeCenter">
          <div className="sg2GaugeLabel">{label}</div>
          <div className="sg2GaugeValue">{clamped}%</div>
          <div className="sg2GaugeConfidence">{confidence} confidence</div>
        </div>
      </div>
    </div>
  );
}

function fmt(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "—";
  const dp = x >= 1000 ? 0 : x >= 10 ? 2 : 5;
  return x.toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

function fmtMoney(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "0.00";
  return x.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function rr(signal) {
  const risk = Math.abs(signal.entry - signal.stop);
  const reward = Math.abs((signal.tps?.[0] ?? signal.entry) - signal.entry);
  return risk > 0 ? reward / risk : 0;
}

function deriveSentiment(activity) {
  if (!activity) {
    return {
      bullish: 50,
      bearish: 50,
      label: "Neutral",
      bias: "Waiting for feed",
      confidence: "Moderate",
    };
  }

  const priceChange = Number(activity.priceChangePercent || 0);
  const trades = Array.isArray(activity.recentTrades) ? activity.recentTrades : [];
  const buyPressureCount = trades.filter((trade) => !trade.buyerMaker).length;
  const sellPressureCount = trades.filter((trade) => trade.buyerMaker).length;
  const totalTrades = trades.length || 1;
  const flowBias = ((buyPressureCount - sellPressureCount) / totalTrades) * 22;
  const priceBias = Math.max(-18, Math.min(18, priceChange * 3.2));
  const bullish = Math.max(10, Math.min(90, Math.round(50 + priceBias + flowBias)));
  const bearish = 100 - bullish;
  const spread = Math.abs(bullish - bearish);

  return {
    bullish,
    bearish,
    label: bullish >= 55 ? "Bullish" : bearish >= 55 ? "Bearish" : "Neutral",
    bias:
      bullish >= 60
        ? "Buy pressure building"
        : bearish >= 60
          ? "Sell pressure rising"
          : "Balanced flow",
    confidence: spread >= 28 ? "High" : spread >= 14 ? "Moderate" : "Light",
  };
}

function formatClock(value) {
  if (!value) return "just now";
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return "just now";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

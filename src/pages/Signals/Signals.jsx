import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Signals.css";

import DashboardNav from "../../components/DashboardNav/DashboardNav";
import { useAuth } from "../../auth/AuthProvider";

/**
 * Signals page designed to resemble the generated mock:
 * - KPI tiles
 * - Current Signal card
 * - Performance chart
 * - Live chart panel with Entry/TP/SL lines
 * - Signal Overview, Trade History, Market Sentiment, News, Upcoming Signals
 *
 * All charts are lightweight SVG so you don't need extra libs.
 */

const TF = ["5M", "15M", "1H", "4H", "1D"];

const DEMO_SIGNALS = [
  {
    id: "sig-btc",
    symbol: "BTC/USDT",
    market: "Crypto",
    side: "LONG",
    confidence: 85,
    entry: 42350,
    stop: 41000,
    tps: [44500, 45200],
    strength: "High",
    timeframe: "4H",
    riskLevel: "Medium",
    reason:
      "Breakout continuation after consolidation; momentum supports trend. Watch retest of breakout zone.",
  },
  {
    id: "sig-eth",
    symbol: "ETH/USDT",
    market: "Crypto",
    side: "LONG",
    confidence: 78,
    entry: 2580,
    stop: 2460,
    tps: [2625, 2750],
    strength: "Medium",
    timeframe: "1H",
    riskLevel: "Low",
    reason:
      "Pullback into demand zone with confluence. Wait for bullish reclaim on lower timeframes.",
  },
  {
    id: "sig-eurusd",
    symbol: "EUR/USD",
    market: "Forex",
    side: "SHORT",
    confidence: 72,
    entry: 1.184,
    stop: 1.192,
    tps: [1.178, 1.171],
    strength: "Medium",
    timeframe: "4H",
    riskLevel: "Medium",
    reason:
      "Rejection at resistance + momentum shift. Prefer entry on retest of supply.",
  },
];

const DEMO_TRADES = [
  { pair: "ETH/USDT", direction: "Long", resultPct: 4.2, entry: 2476, exit: 2580, pl: 3903 },
  { pair: "ADA/USDT", direction: "Short", resultPct: -2.5, entry: 0.62, exit: 0.635, pl: -415 },
  { pair: "BNB/USDT", direction: "Long", resultPct: 6.0, entry: 335, exit: 355, pl: 1220 },
];

const DEMO_NEWS = [
  "Bitcoin nears key resistance level",
  "Ethereum price rebound expected",
  "US CPI data upcoming — volatility risk",
];

const UPCOMING = [
  { pair: "LTC/USDT", signal: "Long", status: "Pending" },
  { pair: "XRP/USDT", signal: "Short", status: "Pending" },
  { pair: "SOL/USDT", signal: "Long", status: "Pending" },
];

export default function Signals() {
  const navigate = useNavigate();
  const { session } = useAuth();

  const userName = useMemo(
    () => session?.name || session?.email || "User",
    [session]
  );

  const [tf, setTf] = useState("4H");
  const [activeId, setActiveId] = useState("sig-btc");

  const active = useMemo(
    () => DEMO_SIGNALS.find((s) => s.id === activeId) || DEMO_SIGNALS[0],
    [activeId]
  );

  const kpis = useMemo(() => {
    const activeSignals = 12;
    const successRate = 78;
    const riskLevel = active.riskLevel;
    return { activeSignals, successRate, riskLevel };
  }, [active]);

  function onTradeNow() {
    navigate("/trading");
  }

  function onDetails() {
    const el = document.getElementById("signalOverview");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onSelectSignal(symId) {
    setActiveId(symId);
  }

  return (
    <div className="tvDash">

      <main className="tvMain tvMain--signalsMock">
        {/* ====== TOP KPI STRIP + TF ====== */}
        <section className="sg2Top">
          <div className="sg2Kpis">
            <div className="sg2Kpi">
              <div className="sg2KpiLabel">Active Signals</div>
              <div className="sg2KpiValue">{kpis.activeSignals}</div>
              <div className="sg2KpiSub">{active.symbol}</div>
            </div>

            <div className="sg2Kpi">
              <div className="sg2KpiLabel">Success Rate</div>
              <div className="sg2KpiValue">{kpis.successRate}%</div>
              <div className="sg2KpiSub">Take Profit Hit</div>
            </div>

            <div className="sg2Kpi">
              <div className="sg2KpiLabel">Risk Level</div>
              <div className="sg2KpiValue">{kpis.riskLevel}</div>
              <div className="sg2KpiSub">Current Risk</div>
            </div>
          </div>

          <div className="sg2Tf">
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

            <button className="sg2GhostBtn" type="button" onClick={() => {}}>
              Settings
            </button>
            <button className="sg2GhostBtn" type="button" onClick={() => {}}>
              Alerts
            </button>
          </div>
        </section>

        {/* ====== MAIN GRID ====== */}
        <section className="sg2Grid">
          {/* LEFT: current signal */}
          <div className="tvPanel sg2Panel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Current Signal</h3>
              <span className="tvHint">Live</span>
            </div>

            <div className="sg2Current">
              <div className="sg2CurrentTop">
                <div className="sg2Pair">{active.symbol}</div>
                <span
                  className={`sg2Side ${
                    active.side === "LONG" ? "buy" : "sell"
                  }`}
                >
                  {active.side}
                </span>
              </div>

              <div className="sg2Levels">
                <div className="sg2LevelRow">
                  <span>Entry</span>
                  <b>{fmt(active.entry)}</b>
                </div>
                <div className="sg2LevelRow">
                  <span>Take Profit</span>
                  <b>
                    {active.tps.map((x) => fmt(x)).join(" • ")}
                  </b>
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
                <button className="sg2Primary" type="button" onClick={onTradeNow}>
                  Trade Now
                </button>
                <button className="sg2Secondary" type="button" onClick={onDetails}>
                  Details
                </button>
              </div>

              <div className="sg2Switch">
                <div className="sg2SwitchTitle">Quick switch</div>
                <div className="sg2SwitchList">
                  {DEMO_SIGNALS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`sg2SwitchItem ${
                        s.id === activeId ? "active" : ""
                      }`}
                      onClick={() => onSelectSignal(s.id)}
                    >
                      <span>{s.symbol}</span>
                      <span className="sg2Muted">{s.timeframe}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE: performance chart */}
          <div className="tvPanel sg2Panel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Performance</h3>
              <span className="tvHint">{tf}</span>
            </div>

            <div className="sg2ChartWrap">
              <MiniLineChart seed={`${active.symbol}-${tf}-perf`} />
              <div className="sg2ChartNote">
                Rolling performance (demo). Wire to your backend later.
              </div>
            </div>
          </div>

          {/* RIGHT: live chart */}
          <div className="tvPanel sg2Panel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">{active.symbol} Live Chart</h3>
              <span className="tvHint">{tf}</span>
            </div>

            <div className="sg2Live">
              <LiveChart
                seed={`${active.symbol}-${tf}-live`}
                entry={active.entry}
                stop={active.stop}
                tp={active.tps?.[0]}
              />
              <div className="sg2Indicators">
                <span>Indicators:</span>
                <button className="sg2ChipBtn" type="button">RSI</button>
                <button className="sg2ChipBtn" type="button">MACD</button>
                <button className="sg2ChipBtn" type="button">Volume</button>
              </div>
            </div>
          </div>

          {/* LEFT BOTTOM: signal overview */}
          <div className="tvPanel sg2Panel" id="signalOverview">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Signal Overview</h3>
              <span className="tvHint">Plan</span>
            </div>

            <div className="sg2Overview">
              <div className="sg2OverviewRow">
                <span>Signal Type</span>
                <b className={active.side === "LONG" ? "tvUp" : "tvDown"}>
                  {active.side} {active.side === "LONG" ? "↑" : "↓"}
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

              <div className="sg2Checklist">
                <div className="sg2ThesisLabel">Checklist</div>
                <label className="sg2Check"><input type="checkbox" /> Wait for confirmation candle</label>
                <label className="sg2Check"><input type="checkbox" /> Avoid news spike window</label>
                <label className="sg2Check"><input type="checkbox" /> Place stop before entry</label>
                <label className="sg2Check"><input type="checkbox" /> Partial at TP1, trail remainder</label>
              </div>
            </div>
          </div>

          {/* MIDDLE BOTTOM: trade history */}
          <div className="tvPanel sg2Panel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Trade History</h3>
              <span className="tvHint">Recent</span>
            </div>

            <div className="tvTable sg2Table" role="table" aria-label="Trade history">
              <div className="tvTr tvTh" role="row">
                <div>Pair</div>
                <div>Direction</div>
                <div>Result</div>
                <div>Entry</div>
                <div>Exit</div>
                <div>P/L</div>
              </div>

              {DEMO_TRADES.map((t) => (
                <div className="tvTr" role="row" key={`${t.pair}-${t.entry}`}>
                  <div className="tvAsset">
                    <span className="tvFlag" aria-hidden="true">◎</span>
                    {t.pair}
                  </div>
                  <div>
                    <span className={`tvSide ${t.direction === "Long" ? "tvSide--buy" : "tvSide--sell"}`}>
                      {t.direction.toUpperCase()}
                    </span>
                  </div>
                  <div className={t.resultPct >= 0 ? "tvUp" : "tvDown"}>
                    {t.resultPct >= 0 ? "+" : ""}
                    {t.resultPct.toFixed(1)}%
                  </div>
                  <div>{fmt(t.entry)}</div>
                  <div>{fmt(t.exit)}</div>
                  <div className={t.pl >= 0 ? "tvUp" : "tvDown"}>
                    {t.pl >= 0 ? "+" : ""}
                    {fmtMoney(t.pl)}
                  </div>
                </div>
              ))}
            </div>

            <div className="sg2MiniChartRow">
              <MiniLineChart seed={`${active.symbol}-${tf}-mini1`} height={90} />
              <MiniLineChart seed={`${active.symbol}-${tf}-mini2`} height={90} />
            </div>
          </div>

          {/* RIGHT BOTTOM: sentiment */}
          <div className="tvPanel sg2Panel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Market Sentiment</h3>
              <span className="tvHint">Now</span>
            </div>

            <div className="sg2Sentiment">
              <SentimentGauge value={65} label="Bullish" />
              <div className="sg2SentimentSplit">
                <div className="sg2SplitRow">
                  <span className="tvUp">Bullish</span>
                  <b className="tvUp">65%</b>
                </div>
                <div className="sg2SplitRow">
                  <span className="tvDown">Bearish</span>
                  <b className="tvDown">35%</b>
                </div>
              </div>

              <div className="sg2SmallCharts">
                <MiniLineChart seed={`${active.symbol}-${tf}-sent1`} height={90} />
                <MiniLineChart seed={`${active.symbol}-${tf}-sent2`} height={90} />
              </div>
            </div>
          </div>

          {/* NEWS */}
          <div className="tvPanel sg2Panel sg2Span2">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">News & Analysis</h3>
              <span className="tvHint">Impact</span>
            </div>

            <div className="sg2News">
              {DEMO_NEWS.map((n) => (
                <div className="sg2NewsRow" key={n}>
                  <span className="sg2Dot" aria-hidden="true">●</span>
                  <span>{n}</span>
                </div>
              ))}
            </div>
          </div>

          {/* UPCOMING */}
          <div className="tvPanel sg2Panel sg2Span1">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Upcoming Signals</h3>
              <span className="tvHint">Queue</span>
            </div>

            <div className="sg2Upcoming">
              <div className="sg2UpcomingHead">
                <span>Pair</span>
                <span>Signal</span>
                <span>Status</span>
              </div>

              {UPCOMING.map((u) => (
                <div className="sg2UpcomingRow" key={u.pair}>
                  <span>{u.pair}</span>
                  <span className={u.signal === "Long" ? "tvUp" : "tvDown"}>{u.signal}</span>
                  <span className="sg2Badge">{u.status}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

/* ==================== UI CHARTS (SVG) ==================== */

function MiniLineChart({ seed = "seed", height = 220 }) {
  const W = 980;
  const H = height;
  const PAD = 16;

  const pts = useMemo(() => genLinePoints(seed, 42), [seed]);
  const { d, areaD, last } = useMemo(() => {
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const span = Math.max(1e-6, max - min);
    const innerW = W - PAD * 2;
    const innerH = H - PAD * 2;

    const xy = pts.map((v, i) => {
      const x = PAD + (i / (pts.length - 1)) * innerW;
      const y = PAD + (1 - (v - min) / span) * innerH;
      return [x, y];
    });

    const path = xy
      .map(([x, y], i) => (i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : `L ${x.toFixed(2)} ${y.toFixed(2)}`))
      .join(" ");

    const baseY = H - PAD;
    const area = `${path} L ${xy[xy.length - 1][0].toFixed(2)} ${baseY.toFixed(2)} L ${PAD} ${baseY} Z`;

    return { d: path, areaD: area, last: xy[xy.length - 1] };
  }, [pts, H]);

  return (
    <div className="sg2Chart">
      <svg className="sg2Svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={`sg2Area-${seed}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(120,90,255,.40)" />
            <stop offset="100%" stopColor="rgba(120,90,255,0)" />
          </linearGradient>
          <pattern id={`sg2Grid-${seed}`} width="70" height="50" patternUnits="userSpaceOnUse">
            <path d="M 70 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="1" />
          </pattern>
          <filter id={`sg2Glow-${seed}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill={`url(#sg2Grid-${seed})`} />
        <path d={areaD} fill={`url(#sg2Area-${seed})`} opacity="0.9" />
        <path d={d} fill="none" stroke="rgba(170,150,255,.95)" strokeWidth="2.4" filter={`url(#sg2Glow-${seed})`} />

        <circle cx={last[0]} cy={last[1]} r="4.8" fill="rgba(160,255,210,.95)" />
        <circle cx={last[0]} cy={last[1]} r="10" fill="rgba(160,255,210,.16)" />
      </svg>
    </div>
  );
}

function LiveChart({ seed = "seed", entry, stop, tp }) {
  // Not a real candle chart — lightweight chart that looks the part.
  const W = 980;
  const H = 330;
  const PAD = 18;

  const prices = useMemo(() => genLinePoints(seed, 60), [seed]);

  const min = Math.min(...prices, stop ?? Infinity, entry ?? Infinity, tp ?? Infinity);
  const max = Math.max(...prices, stop ?? -Infinity, entry ?? -Infinity, tp ?? -Infinity);
  const span = Math.max(1e-6, max - min);

  const toY = (p) => {
    const innerH = H - PAD * 2;
    return PAD + (1 - (p - min) / span) * innerH;
  };

  const toX = (i) => {
    const innerW = W - PAD * 2;
    return PAD + (i / (prices.length - 1)) * innerW;
  };

  const path = prices
    .map((p, i) => {
      const x = toX(i);
      const y = toY(p);
      return i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : `L ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");

  const last = prices[prices.length - 1];

  return (
    <div className="sg2LiveChart">
      <svg className="sg2Svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <pattern id={`sg2Grid-live-${seed}`} width="70" height="50" patternUnits="userSpaceOnUse">
            <path d="M 70 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="1" />
          </pattern>
          <filter id={`sg2Glow-live-${seed}`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill={`url(#sg2Grid-live-${seed})`} />

        {/* price line */}
        <path d={path} fill="none" stroke="rgba(170,150,255,.95)" strokeWidth="2.6" filter={`url(#sg2Glow-live-${seed})`} />

        {/* entry/tp/sl lines */}
        {Number.isFinite(entry) && (
          <LevelLine y={toY(entry)} label="Entry" tone="entry" />
        )}
        {Number.isFinite(tp) && (
          <LevelLine y={toY(tp)} label="Take Profit" tone="tp" />
        )}
        {Number.isFinite(stop) && (
          <LevelLine y={toY(stop)} label="Stop Loss" tone="sl" />
        )}

        {/* last price bubble */}
        <circle cx={W - PAD} cy={toY(last)} r="5.2" fill="rgba(160,255,210,.95)" />
        <circle cx={W - PAD} cy={toY(last)} r="12" fill="rgba(160,255,210,.16)" />

        <g transform={`translate(${W - 170}, ${Math.max(22, toY(last) - 18)})`}>
          <rect x="0" y="-16" rx="12" ry="12" width="150" height="32" fill="rgba(0,0,0,.35)" stroke="rgba(255,255,255,.14)" />
          <text x="12" y="5" className="sg2Bubble">{fmt(last)}</text>
        </g>
      </svg>
    </div>
  );
}

function LevelLine({ y, label, tone }) {
  const W = 980;
  const PAD = 18;

  const cls =
    tone === "entry" ? "sg2Level entry" : tone === "tp" ? "sg2Level tp" : "sg2Level sl";

  return (
    <g>
      <line
        x1={PAD}
        x2={W - PAD}
        y1={y}
        y2={y}
        className={cls}
      />
      <g transform={`translate(${PAD + 8}, ${y})`}>
        <rect x="0" y="-14" rx="10" ry="10" width={tone === "take" ? 110 : 96} height="28" className={`sg2Tag ${tone}`} />
        <text x="10" y="5" className="sg2TagText">{label}</text>
      </g>
    </g>
  );
}

function SentimentGauge({ value = 65, label = "Bullish" }) {
  const clamped = Math.max(0, Math.min(100, value));
  const deg = (clamped / 100) * 180;

  return (
    <div className="sg2Gauge">
      <div className="sg2GaugeArc">
        <div className="sg2GaugeNeedle" style={{ transform: `rotate(${deg}deg)` }} />
        <div className="sg2GaugeCenter">
          <div className="sg2GaugeLabel">{label}</div>
          <div className="sg2GaugeValue">{clamped}%</div>
        </div>
      </div>
    </div>
  );
}

/* ==================== helpers ==================== */

function genLinePoints(seed, n = 40) {
  const r = mulberry32(hash(seed));
  let v = 100 + r() * 10;
  const out = [];
  for (let i = 0; i < n; i++) {
    v = Math.max(0.0001, v + (r() - 0.45) * 2 + (r() - 0.5) * 3 * 0.2);
    out.push(v);
  }
  return out;
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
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

function rr(sig) {
  const risk = Math.abs(sig.entry - sig.stop);
  const reward = Math.abs((sig.tps?.[0] ?? sig.entry) - sig.entry);
  return risk > 0 ? reward / risk : 0;
}
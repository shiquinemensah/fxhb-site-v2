import { useEffect, useMemo, useState } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { marketProfiles } from "../../data/marketProfiles";
import logo from "../../assets/logo.png"; // adjust path if needed

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import "./MarketDetail.css";

const TF = ["1D", "1W", "1M", "3M", "1Y"];

export default function MarketDetail() {
  const { symbol } = useParams();
  const { state } = useLocation();
  const row = state?.row;

  const [tf, setTf] = useState("1M");

  // ✅ Scroll to top when opening this page (or switching symbol)
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [symbol]);

  // Normalize symbol for JSON lookup
  const sym = (symbol ?? "").toUpperCase();
  const profile = marketProfiles?.[sym];

  // Optional fundamentals (passed in state or placeholders)
  const fundamentals = useMemo(() => {
    return (
      state?.fundamentals ?? {
        earnings: {
          nextReportDate: "≈ April 23",
          reportPeriod: "Q1 2026",
          epsEstimate: { value: 1.62, unit: "USD" },
          revenueEstimate: { value: 176.94, unit: "B", currency: "USD" },
        },
        keyStats: {
          marketCap: { value: 2.23, unit: "T", currency: "USD" },
          dividendYield: "—",
          peTtm: 29.32,
          epsTtm: { value: 7.29, unit: "USD" },

          netIncomeFy: { value: 77.67, unit: "B", currency: "USD" },
          revenueFy: { value: 716.92, unit: "B", currency: "USD" },
          sharesFloat: { value: 9.69, unit: "B" },
          beta1y: 1.48,
        },
        employees: {
          employeesFy: { value: 1.58, unit: "M" },
          change1y: { value: "+20K", pct: "+1.29%" },
          revenuePerEmployee1y: { value: 454.9, unit: "K", currency: "USD" },
          netIncomePerEmployee1y: { value: 49.28, unit: "K", currency: "USD" },
        },
      }
    );
  }, [state]);

  // Refresh/direct open fallback
  // Still show About using JSON even if row doesn't exist
  if (!row) {
    const aboutTitle =
      profile?.type === "stock" ? "About Company" : "About Asset";

    return (
      <div className="md-page">
        <TopLine symbol={symbol} />

        <h1 className="md-h1">Market: {symbol}</h1>
        <p className="md-muted">
          No card snapshot available (refresh/direct URL). Add a fetch-by-symbol
          fallback later.
        </p>

        <SectionTitle>{aboutTitle}</SectionTitle>
        <div className="md-about">
          <p className="md-aboutText">
            {profile?.description ?? "Description coming soon."}
          </p>

          {profile ? (
            <div className="md-aboutMeta">
              {profile.sector ? (
                <div className="md-aboutMetaRow">
                  <span className="md-aboutK">Sector</span>
                  <span className="md-aboutV">{profile.sector}</span>
                </div>
              ) : null}

              {profile.industry ? (
                <div className="md-aboutMetaRow">
                  <span className="md-aboutK">Industry</span>
                  <span className="md-aboutV">{profile.industry}</span>
                </div>
              ) : null}

              {profile.headquarters ? (
                <div className="md-aboutMetaRow">
                  <span className="md-aboutK">HQ</span>
                  <span className="md-aboutV">{profile.headquarters}</span>
                </div>
              ) : null}

              {profile.website ? (
                <div className="md-aboutMetaRow">
                  <span className="md-aboutK">Website</span>
                  <a
                    className="md-aboutV md-link"
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {profile.website}
                  </a>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <Link to="/" className="md-back">
          ← Back
        </Link>
      </div>
    );
  }

  const priceStr = safeNumber(row.price)
    ? Number(row.price).toFixed(row.dp)
    : "—";
  const changePctStr = safeNumber(row.changePct)
    ? row.changePct.toFixed(2)
    : "—";
  const isUp = (row.changePct ?? 0) >= 0;

  // Mock chart series derived from selected row
  const series = useMemo(() => {
    const base = safeNumber(row.price) ? Number(row.price) : 100;
    const volBase = safeNumber(row.volume) ? Number(row.volume) : 1_200_000;

    const points = tfToPoints(tf);
    const stepLabel = tfToLabelStep(tf);

    // deterministic-ish seed from symbol so it doesn't jump wildly
    const seed = hashCode(row.symbol);
    const rng = mulberry32(seed);

    let last = base;
    const out = [];

    for (let i = 0; i < points; i++) {
      const drift = (rng() - 0.5) * base * 0.01;
      last = Math.max(0.0001, last + drift);

      const volNoise = rng() * 0.6 + 0.7; // 0.7..1.3
      const vol = Math.round(volBase * volNoise);

      out.push({
        idx: i,
        t: formatTimeLabel(i, points, stepLabel),
        price: round(last, row.dp ?? 2),
        volume: vol,
      });
    }
    return out;
  }, [row.symbol, row.price, row.dp, row.volume, tf]);

  const minP = Math.min(...series.map((d) => d.price));
  const maxP = Math.max(...series.map((d) => d.price));

  const aboutTitle =
    profile?.type === "stock" ? "About Company" : "About Asset";
  const aboutText =
    profile?.description ??
    `Description coming soon for ${row.symbol}. (Add it to marketProfiles.js)`;

  return (
    <div className="md-page">
      <TopLine symbol={row.symbol} />

      {/* Header */}
      <div className="md-header">
        <div className="md-symRow">
          <div className="md-badgeWrap" aria-hidden="true">
            <div className="md-badge">{row.badge ?? "●"}</div>
          </div>

          <div className="md-symInfo">
            <div className="md-symName">
              {row.symbol}
              <span className="md-symNameMuted"> · {row.name}</span>
            </div>

            <div className="md-priceRow">
              <span className="md-price">
                {priceStr}
                {row.unit ? <span className="md-unit">{row.unit}</span> : null}
              </span>

              <span className={`md-delta ${isUp ? "is-up" : "is-down"}`}>
                {safeNumber(row.changeAbs) ? (
                  <>
                    {row.changeAbs >= 0 ? "+" : ""}
                    {Number(row.changeAbs).toFixed(row.dp ?? 2)}
                    {"  "}
                  </>
                ) : null}
                {safeNumber(row.changePct) ? (
                  <>
                    {isUp ? "+" : ""}
                    {changePctStr}%
                  </>
                ) : null}
              </span>
            </div>
          </div>

          <div className="md-actions">
            <button type="button" className="md-primaryBtn">
              See on Supercharts
            </button>
          </div>
        </div>
      </div>

      {/* CHART */}
      <SectionTitle>Chart</SectionTitle>

      <div className="md-chartCard">
        <div className="md-chartTop">
          <div className="md-chartMeta">
            <div className="md-chartBig">{row.symbol}</div>
            <div className="md-chartSmall">
              Range: {minP.toFixed(row.dp ?? 2)} — {maxP.toFixed(row.dp ?? 2)}
            </div>
          </div>

          <div className="md-tf">
            {TF.map((k) => (
              <button
                key={k}
                type="button"
                className={`md-tfBtn ${tf === k ? "is-active" : ""}`}
                onClick={() => setTf(k)}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        <div className="md-chartGrid">
          {/* Price line */}
          <div className="md-chartPane">
            <div className="md-chartLabel">Price</div>
            <div className="md-chartBox">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={series}>
                  <CartesianGrid
                    strokeDasharray="4 6"
                    stroke="rgba(255,255,255,0.10)"
                  />
                  <XAxis
                    dataKey="t"
                    stroke="rgba(255,255,255,0.45)"
                    tickLine={false}
                  />
                  <YAxis
                    domain={["auto", "auto"]}
                    stroke="rgba(255,255,255,0.45)"
                    tickLine={false}
                    width={50}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(16,20,26,0.95)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 12,
                    }}
                    labelStyle={{ color: "rgba(255,255,255,0.75)" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke={isUp ? "#11c76f" : "#ff4d4d"}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Volume bars */}
          <div className="md-chartPane">
            <div className="md-chartLabel">Volume</div>
            <div className="md-chartBox">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={series}>
                  <CartesianGrid
                    strokeDasharray="4 6"
                    stroke="rgba(255,255,255,0.10)"
                  />
                  <XAxis
                    dataKey="t"
                    stroke="rgba(255,255,255,0.45)"
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, "auto"]}
                    stroke="rgba(255,255,255,0.45)"
                    tickLine={false}
                    width={50}
                    tickFormatter={(v) => formatCompact(v)}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(16,20,26,0.95)",
                      border: "1px solid rgba(255,255,255,0.12)",
                      borderRadius: 12,
                    }}
                    labelStyle={{ color: "rgba(255,255,255,0.75)" }}
                    formatter={(v) => [formatCompact(v), "Volume"]}
                  />
                  <Bar dataKey="volume" fill="rgba(182,255,45,0.55)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* UPCOMING EARNINGS */}
      <SectionTitle>Upcoming earnings</SectionTitle>
      <div className="md-grid4">
        <InfoBlock
          label="Next report date"
          value={fundamentals.earnings?.nextReportDate}
        />
        <InfoBlock
          label="Report period"
          value={fundamentals.earnings?.reportPeriod}
        />
        <InfoBlock
          label="EPS estimate"
          value={fmtMoney(
            fundamentals.earnings?.epsEstimate?.value,
            fundamentals.earnings?.epsEstimate?.unit
          )}
        />
        <InfoBlock
          label="Revenue estimate"
          value={fmtBigMoney(fundamentals.earnings?.revenueEstimate)}
        />
      </div>

      {/* KEY STATS */}
      <SectionTitle>Key stats</SectionTitle>
      <div className="md-grid4">
        <InfoBlock
          label="Market capitalization"
          value={fmtBigMoney(fundamentals.keyStats?.marketCap)}
        />
        <InfoBlock
          label="Dividend yield (indicated)"
          value={fundamentals.keyStats?.dividendYield}
        />
        <InfoBlock
          label="Price to earnings Ratio (TTM)"
          value={fmtNumber(fundamentals.keyStats?.peTtm)}
        />
        <InfoBlock
          label="Basic EPS (TTM)"
          value={fmtMoney(
            fundamentals.keyStats?.epsTtm?.value,
            fundamentals.keyStats?.epsTtm?.unit
          )}
        />

        <InfoBlock
          label="Net income (FY)"
          value={fmtBigMoney(fundamentals.keyStats?.netIncomeFy)}
        />
        <InfoBlock
          label="Revenue (FY)"
          value={fmtBigMoney(fundamentals.keyStats?.revenueFy)}
        />
        <InfoBlock
          label="Shares float"
          value={fmtBigNumber(fundamentals.keyStats?.sharesFloat)}
        />
        <InfoBlock
          label="Beta (1Y)"
          value={fmtNumber(fundamentals.keyStats?.beta1y)}
        />
      </div>

      {/* EMPLOYEES */}
      <SectionTitle>Employees</SectionTitle>
      <div className="md-grid4">
        <InfoBlock
          label="Employees (FY)"
          value={fmtBigNumber(fundamentals.employees?.employeesFy)}
        />
        <InfoBlock
          label="Change (1Y)"
          value={`${fundamentals.employees?.change1y?.value ?? "—"} ${
            fundamentals.employees?.change1y?.pct ?? ""
          }`}
          accent
        />
        <InfoBlock
          label="Revenue / Employee (1Y)"
          value={fmtBigMoney(fundamentals.employees?.revenuePerEmployee1y)}
        />
        <InfoBlock
          label="Net income / Employee (1Y)"
          value={fmtBigMoney(fundamentals.employees?.netIncomePerEmployee1y)}
        />
      </div>

      {/* ABOUT from JSON */}
      <SectionTitle>{aboutTitle}</SectionTitle>
      <div className="md-about">
        <p className="md-aboutText">{aboutText}</p>

        {profile ? (
          <div className="md-aboutMeta">
            {profile.sector ? (
              <div className="md-aboutMetaRow">
                <span className="md-aboutK">Sector</span>
                <span className="md-aboutV">{profile.sector}</span>
              </div>
            ) : null}

            {profile.industry ? (
              <div className="md-aboutMetaRow">
                <span className="md-aboutK">Industry</span>
                <span className="md-aboutV">{profile.industry}</span>
              </div>
            ) : null}

            {profile.headquarters ? (
              <div className="md-aboutMetaRow">
                <span className="md-aboutK">HQ</span>
                <span className="md-aboutV">{profile.headquarters}</span>
              </div>
            ) : null}

            {profile.website ? (
              <div className="md-aboutMetaRow">
                <span className="md-aboutK">Website</span>
                <a
                  className="md-aboutV md-link"
                  href={profile.website}
                  target="_blank"
                  rel="noreferrer"
                >
                  {profile.website}
                </a>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      <Link to="/" className="md-back">
        ← Back
      </Link>
    </div>
  );
}

function TopLine({ symbol }) {
  return (
    <div className="md-topLine">
      <div className="md-brand">
        <Link className="brand" to="/" aria-label="Home">
          <img
            src={logo}
            alt="FXHB logo"
            className="brand-logo"
            draggable="false"
          />
        </Link>
      </div>
      <div className="md-search">Search (⌘K)</div>
      <div className="md-topRight">
        <span className="md-lang">EN</span>
        <span className="md-dot" />
        <span className="md-smallSym">{symbol}</span>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div className="md-sectionTitleRow">
      <h2 className="md-h2">
        {children} <span className="md-chev">›</span>
      </h2>
    </div>
  );
}

function InfoBlock({ label, value, accent = false }) {
  return (
    <div className={`md-block ${accent ? "is-accent" : ""}`}>
      <div className="md-blockLabel">{label}</div>
      <div className="md-blockValue">{value ?? "—"}</div>
    </div>
  );
}

/* ------------------ formatting helpers ------------------ */
function safeNumber(x) {
  return Number.isFinite(Number(x));
}
function round(n, dp = 2) {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}
function fmtNumber(x) {
  if (!safeNumber(x)) return "—";
  return String(Number(x));
}
function fmtMoney(value, unit) {
  if (!safeNumber(value)) return "—";
  return `${Number(value).toFixed(2)}${unit ? ` ${unit}` : ""}`;
}
function fmtBigNumber(obj) {
  if (!obj) return "—";
  const v = obj.value;
  if (!safeNumber(v)) return "—";
  return `${Number(v).toFixed(2)}${obj.unit ? ` ${obj.unit}` : ""}`;
}
function fmtBigMoney(obj) {
  if (!obj) return "—";
  const v = obj.value;
  if (!safeNumber(v)) return "—";
  const unit = obj.unit ? obj.unit : "";
  const currency = obj.currency ? obj.currency : "";
  return `${Number(v).toFixed(2)}${unit ? ` ${unit}` : ""}${
    currency ? ` ${currency}` : ""
  }`;
}
function formatCompact(n) {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e12) return (n / 1e12).toFixed(2) + "T";
  if (abs >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return (n / 1e3).toFixed(2) + "K";
  return String(Math.round(n));
}

/* ------------------ time-series helpers ------------------ */
function tfToPoints(tf) {
  switch (tf) {
    case "1D":
      return 24;
    case "1W":
      return 28;
    case "1M":
      return 30;
    case "3M":
      return 60;
    case "1Y":
      return 120;
    default:
      return 30;
  }
}
function tfToLabelStep(tf) {
  switch (tf) {
    case "1D":
      return "hour";
    case "1W":
      return "day";
    case "1M":
      return "day";
    case "3M":
      return "week";
    case "1Y":
      return "month";
    default:
      return "day";
  }
}
function formatTimeLabel(i, points, step) {
  if (step === "hour") return `${i}h`;
  if (step === "day") {
    const day = Math.floor((i / Math.max(1, points - 1)) * 29) + 1;
    return `D${day}`;
  }
  if (step === "week") {
    const w = Math.floor((i / Math.max(1, points - 1)) * 11) + 1;
    return `W${w}`;
  }
  const m = Math.floor((i / Math.max(1, points - 1)) * 11) + 1;
  return `M${m}`;
}

// deterministic RNG helpers
function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return h;
}
function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
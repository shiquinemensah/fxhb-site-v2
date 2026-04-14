import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import "./MarketSummary.css";
import { useMarketSummary } from "../../hooks/useMarketSummary";

const TABS = [
  "Indices",
  "Stocks",
  "ETFs",
  "Crypto",
  "Forex",
  "Futures",
  "Commodities",
];

const TF = ["1D", "1W", "1M", "3M", "1Y", "ALL"];

export default function MarketSummary() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("Forex");

  // ✅ selected market + timeframe drives the chart
  const [selectedSymbol, setSelectedSymbol] = useState(null);
  const [tf, setTf] = useState("1D");

  const wrapRef = useRef(null);
  const cardsRef = useRef(null);
  const chartRef = useRef(null);

  const { rows, liveTime, loading, lastUpdated } = useMarketSummary(tab);

  // show more cards like TradingView
  const activeRows = useMemo(() => rows.slice(0, 8), [rows]);

  // when rows change (tab swap / first load), default select first card
  useEffect(() => {
    if (!activeRows.length) return;
    setSelectedSymbol((prev) => prev ?? activeRows[0].symbol);
  }, [activeRows]);

  const selectedRow = useMemo(() => {
    if (!activeRows.length) return null;
    const sym = selectedSymbol ?? activeRows[0]?.symbol;
    return activeRows.find((r) => r.symbol === sym) ?? activeRows[0];
  }, [activeRows, selectedSymbol]);

  const activeTitle = useMemo(() => {
    if (!selectedRow) return "Market Summary";
    if (tab === "Forex") return "Forex Overview";
    if (tab === "Crypto") return "Crypto Overview";
    if (tab === "Indices") return "Major indices";
    return `${tab} Overview`;
  }, [tab, selectedRow]);

  // ✅ build chart series from selected row + timeframe (deterministic)
  const chartSeries = useMemo(() => {
    if (!selectedRow) return [1, 1.02, 1.01, 1.03, 1.025, 1.04, 1.037];

    const base = Number.isFinite(Number(selectedRow.price))
      ? Number(selectedRow.price)
      : 100;

    return buildSeries({
      symbol: selectedRow.symbol,
      base,
      tf,
    });
  }, [selectedRow, tf]);

  // animate cards + chart in
  function animateIn() {
    const cards = cardsRef.current;
    const chart = chartRef.current;
    if (!cards || !chart) return;

    gsap.killTweensOf([cards.children, chart]);

    gsap.fromTo(
      cards.children,
      { y: 10, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.35,
        stagger: 0.05,
        ease: "power2.out",
        overwrite: true,
      }
    );

    gsap.fromTo(
      chart,
      { opacity: 0, y: 8 },
      {
        opacity: 1,
        y: 0,
        duration: 0.35,
        ease: "power2.out",
        overwrite: true,
      }
    );
  }

  // initial animate + re-animate when tab changes
  useEffect(() => {
    requestAnimationFrame(animateIn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  function onTabClick(next) {
    if (next === tab) return;

    const cards = cardsRef.current;
    const chart = chartRef.current;

    gsap.to([...(cards?.children ?? []), chart].filter(Boolean), {
      opacity: 0,
      y: -6,
      duration: 0.18,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => {
        setTab(next);
        setTf("1D");
        setSelectedSymbol(null); // will auto-select first row when rows arrive
      },
    });
  }

  // ✅ click card = select (update chart)
  function onSelectCard(row) {
    if (!row) return;

    // micro-animation so selection feels alive
    const cards = cardsRef.current;
    if (cards?.children?.length) {
      gsap.to(cards.children, {
        opacity: 0.95,
        duration: 0.12,
        overwrite: true,
      });
    }

    setSelectedSymbol(row.symbol);

    // animate chart swap
    if (chartRef.current) {
      gsap.fromTo(
        chartRef.current,
        { opacity: 0.2, y: 6 },
        { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }
      );
    }
  }

  // ✅ open details (and pass row snapshot to MarketDetail)
  function onOpenMarket(row) {
    if (!row) return;

    window.scrollTo({ top: 0, behavior: "instant" });

    navigate(`/markets/${encodeURIComponent(row.symbol)}`, {
      state: { row },
    });
  }

  const isUp = (selectedRow?.changePct ?? 0) >= 0;

  return (
    <section className="ms" ref={wrapRef}>
      <div className="ms-inner">
        <header className="ms-head">
          <h2 className="ms-title">
            Market summary <span className="ms-chevron">›</span>
          </h2>

          <div className="ms-tabs" role="tablist" aria-label="Market categories">
            {TABS.map((t) => (
              <button
                key={t}
                className={`ms-tab ${t === tab ? "is-active" : ""}`}
                type="button"
                role="tab"
                aria-selected={t === tab}
                onClick={() => onTabClick(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="ms-meta">
            <span className={`ms-dot ${loading ? "is-loading" : ""}`} />
            <span className="ms-live">Live</span>
            <span className="ms-time">{liveTime}</span>
            <span className="ms-updated">
              {lastUpdated ? `· updated ${lastUpdated}` : ""}
            </span>
          </div>
        </header>

        {/* Cards */}
        <div className="ms-cards" ref={cardsRef}>
          {activeRows.map((r) => {
            const active = r.symbol === selectedRow?.symbol;

            return (
              <button
                key={r.symbol}
                className={`ms-card ${active ? "is-active" : ""}`}
                type="button"
                onClick={() => onSelectCard(r)}
                aria-label={`Select ${r.symbol}`}
              >
                <div className="ms-cardTop">
                  <span className="ms-flag">{r.flag}</span>

                  <div className="ms-pair">
                    <div className="ms-symbol">{r.symbol}</div>
                    <div className="ms-kind">{r.kind}</div>
                  </div>

                  {/* ✅ explicit “Open” action */}
                  <button
                    type="button"
                    className="ms-openBtn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenMarket(r);
                    }}
                    aria-label={`Open ${r.symbol}`}
                  >
                    Open
                  </button>
                </div>

                <div className="ms-cardBottom">
                  <div className="ms-price">
                    {Number(r.price).toFixed(r.dp)}
                    <span className="ms-unit">{r.unit}</span>
                  </div>

                  <div
                    className={`ms-change ${r.changePct >= 0 ? "is-up" : "is-down"}`}
                  >
                    {r.changePct >= 0 ? "+" : ""}
                    {r.changePct.toFixed(2)}%
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Chart header row */}
        <div className="ms-row">
          <div className="ms-rowLeft">
            <h3 className="ms-subhead">{activeTitle}</h3>

            {selectedRow ? (
              <div className="ms-selectedMeta">
                <span className="ms-selectedSym">{selectedRow.symbol}</span>
                <span className="ms-selectedPrice">
                  {Number(selectedRow.price).toFixed(selectedRow.dp)}
                  {selectedRow.unit ? ` ${selectedRow.unit}` : ""}
                </span>
                <span className={`ms-selectedDelta ${isUp ? "is-up" : "is-down"}`}>
                  {isUp ? "+" : ""}
                  {Number(selectedRow.changePct ?? 0).toFixed(2)}%
                </span>
              </div>
            ) : null}
          </div>

          <div className="ms-rowRight">
            {/* ✅ more buttons like TradingView */}
            <div className="ms-tf">
              {TF.map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`ms-tfBtn ${tf === k ? "is-active" : ""}`}
                  onClick={() => setTf(k)}
                >
                  {k}
                </button>
              ))}
            </div>

            <div className="ms-liveWrap">
              <span className="ms-liveSmall">Live</span>
              <span className="ms-timeSmall">{liveTime}</span>
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="ms-chart" ref={chartRef} aria-label="Overview chart">
          <MiniLineChart
            series={chartSeries}
            label={selectedRow?.price ?? 0}
          />
        </div>
      </div>
    </section>
  );
}

/* ==============================
   SVG CHART (animated)
================================ */
function MiniLineChart({ series, label }) {
  const lineRef = useRef(null);
  const glowRef = useRef(null);
  const dotRef = useRef(null);

  const W = 1000;
  const H = 380;

  const padX = 30;
  const padTop = 24;
  const padBottom = 32;

  const safe =
    Array.isArray(series) && series.length >= 6
      ? series
      : [1, 1.02, 1.01, 1.03, 1.025, 1.04, 1.037];

  const { lineD, areaD, last } = useMemo(() => {
    const lo = Math.min(...safe);
    const hi = Math.max(...safe);
    const span = Math.max(1e-9, hi - lo);

    const innerW = W - padX * 2;
    const innerH = H - padTop - padBottom;

    const pts = safe.map((v, i) => ({
      x: padX + (i / (safe.length - 1)) * innerW,
      y: padTop + (1 - (v - lo) / span) * innerH,
    }));

    function curve(points) {
      let d = `M ${points[0].x} ${points[0].y}`;
      for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i - 1] || points[i];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2] || p2;

        const c1x = p1.x + (p2.x - p0.x) / 6;
        const c1y = p1.y + (p2.y - p0.y) / 6;
        const c2x = p2.x - (p3.x - p1.x) / 6;
        const c2y = p2.y - (p3.y - p1.y) / 6;

        d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
      }
      return d;
    }

    const dLine = curve(pts);
    const dArea =
      `${dLine} L ${pts[pts.length - 1].x} ${H - padBottom} L ${pts[0].x} ${
        H - padBottom
      } Z`;

    return { lineD: dLine, areaD: dArea, last: pts[pts.length - 1] };
  }, [safe]);

  // ✅ side-effects belong in useEffect (not useMemo)
  useEffect(() => {
    const line = lineRef.current;
    const glow = glowRef.current;
    const dot = dotRef.current;
    if (!line || !glow || !dot) return;

    const len = line.getTotalLength();

    gsap.killTweensOf([line, glow, dot]);

    gsap.set([line, glow], { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(dot, { scale: 0.5, opacity: 0 });

    const tl = gsap.timeline();
    tl.to([glow, line], { strokeDashoffset: 0, duration: 0.7, ease: "power2.out" })
      .to(dot, { scale: 1, opacity: 1, duration: 0.2 }, "-=0.2")
      .to(dot, {
        scale: 1.35,
        duration: 0.9,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

    return () => tl.kill();
  }, [lineD]);

  return (
    <svg className="ms-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id="fxhbFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(76,125,255,.25)" />
          <stop offset="60%" stopColor="rgba(177,60,255,.18)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </linearGradient>

        <linearGradient id="fxhbLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4C7DFF" />
          <stop offset="50%" stopColor="#B13CFF" />
          <stop offset="100%" stopColor="#FF4FD8" />
        </linearGradient>

        <filter id="fxhbGlow">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* grid */}
      <g className="ms-grid">
        {Array.from({ length: 6 }).map((_, i) => {
          const y = padTop + (i / 5) * (H - padTop - padBottom);
          return <line key={i} x1={padX} x2={W - padX} y1={y} y2={y} />;
        })}
      </g>

      {/* area */}
      <path d={areaD} fill="url(#fxhbFill)" />

      {/* glow + line */}
      <path
        ref={glowRef}
        d={lineD}
        stroke="url(#fxhbLine)"
        strokeWidth="2"
        fill="none"
        filter="url(#fxhbGlow)"
        opacity=".6"
      />
      <path ref={lineRef} d={lineD} stroke="url(#fxhbLine)" strokeWidth="2" fill="none" />

      {/* live dot */}
      <circle ref={dotRef} cx={last.x} cy={last.y} r="7" fill="#FF4FD8" />

      {/* price pill */}
      <g>
        <rect
          x={W - 190}
          y={30}
          width={150}
          height={48}
          rx={16}
          fill="rgba(0,0,0,.45)"
          stroke="rgba(255,255,255,.15)"
        />
        <text x={W - 115} y={60} textAnchor="middle" fill="white" fontWeight="900">
          {Number(label).toFixed(5)}
        </text>
      </g>
    </svg>
  );
}

/* ==============================
   SERIES GENERATION (deterministic)
================================ */
function buildSeries({ symbol, base, tf }) {
  const points = tfToPoints(tf);
  const seed = hashCode(symbol + "|" + tf);
  const rng = mulberry32(seed);

  let last = base;
  const out = [];

  for (let i = 0; i < points; i++) {
    const drift = (rng() - 0.5) * base * tfVol(tf);
    last = Math.max(0.0001, last + drift);

    out.push(round(last, 6));
  }

  // keep it stable if series is too short
  if (out.length < 7) {
    while (out.length < 7) out.push(out[out.length - 1] ?? base);
  }

  return out;
}

function tfToPoints(tf) {
  switch (tf) {
    case "1D":
      return 70;
    case "1W":
      return 90;
    case "1M":
      return 110;
    case "3M":
      return 140;
    case "1Y":
      return 180;
    case "ALL":
      return 220;
    default:
      return 110;
  }
}

function tfVol(tf) {
  // volatility per step (feel free to tweak)
  switch (tf) {
    case "1D":
      return 0.006 * baseGuard;
    case "1W":
      return 0.009 * baseGuard;
    case "1M":
      return 0.012 * baseGuard;
    case "3M":
      return 0.016 * baseGuard;
    case "1Y":
      return 0.020 * baseGuard;
    case "ALL":
      return 0.024 * baseGuard;
    default:
      return 0.012 * baseGuard;
  }
}

// small helper to avoid “base not in scope” in tfVol
const baseGuard = 1;

function round(n, dp = 6) {
  const f = 10 ** dp;
  return Math.round(n * f) / f;
}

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
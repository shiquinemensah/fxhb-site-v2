import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import "./Performance.css";

import { usePerformanceMock } from "../../hooks/usePerformanceMock";

const TABS = [
  "Forex",
  "Stocks",
  "Crypto",
  "ETFs",
  "Indices",
  "Futures",
  "Commodities",
];

export default function Performance() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("Stocks");

  const wrapRef = useRef(null);
  const gridRef = useRef(null);

  const { rows, liveTime, loading } = usePerformanceMock(tab);

  const topRows = useMemo(() => rows.slice(0, 6), [rows]);

  /* ---------------------------------
     Card animation (same as others)
  --------------------------------- */
  function animateIn() {
    const grid = gridRef.current;
    if (!grid) return;

    gsap.killTweensOf(grid.children);

    gsap.fromTo(
      grid.children,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, stagger: 0.05, ease: "power2.out" }
    );
  }

  function onTab(next) {
    if (next === tab) return;

    const grid = gridRef.current;
    if (!grid) {
      setTab(next);
      return;
    }

    gsap.to(grid.children, {
      opacity: 0,
      y: -6,
      duration: 0.18,
      ease: "power2.in",
      onComplete: () => {
        setTab(next);
        requestAnimationFrame(animateIn);
      },
    });
  }

  useEffect(() => {
    if (!gridRef.current) return;
    animateIn();
    // eslint-disable-next-line
  }, [tab]);

  /* ---------------------------------
     ✅ SAME FIX AS TOP GAINERS/LOSERS
     pass full row + scroll to top
  --------------------------------- */
  function onRow(row) {
    window.scrollTo({ top: 0, behavior: "instant" });

    navigate(`/markets/${encodeURIComponent(row.symbol)}`, {
      state: { row },
    });
  }

  return (
    <section className="perf" ref={wrapRef}>
      <div className="perf-inner">
        <header className="perf-head">
          <h2 className="perf-title">
            Performance <span className="perf-chev">›</span>
          </h2>

          <h3 className="perf-subtitle">
            Highest volume <span className="perf-chevSmall">›</span>
          </h3>

          <div
            className="perf-tabs"
            role="tablist"
            aria-label="Performance categories"
          >
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`perf-tab ${t === tab ? "is-active" : ""}`}
                onClick={() => onTab(t)}
                aria-selected={t === tab}
                role="tab"
              >
                {t}
              </button>
            ))}
          </div>

          <div className="perf-meta">
            <span className={`perf-dot ${loading ? "is-loading" : ""}`} />
            <span className="perf-live">Live</span>
            <span className="perf-time">{liveTime}</span>
          </div>
        </header>

        <div className="perf-grid" ref={gridRef}>
          {topRows.map((r) => (
            <button
              key={r.symbol}
              className="perf-row"
              type="button"
              onClick={() => onRow(r)} 
              aria-label={`Open ${r.symbol}`}
            >
              <div className="perf-left">
                <div className="perf-icon" aria-hidden="true">
                  {r.badge}
                </div>

                <div className="perf-info">
                  <div className="perf-name">{r.name}</div>
                  <div className="perf-ticker">{r.symbol}</div>
                </div>
              </div>

              <div className="perf-right">
                <div className="perf-price">
                  {Number(r.price).toFixed(r.dp)}{" "}
                  {r.unit ? <span className="perf-unit">{r.unit}</span> : null}
                </div>

                <div
                  className={`perf-change ${
                    r.changePct >= 0 ? "is-up" : "is-down"
                  }`}
                >
                  {r.changePct >= 0 ? "+" : ""}
                  {r.changePct.toFixed(2)}%
                </div>

                <div className="perf-vol">
                  Vol: <span>{formatCompact(r.volume)}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- helpers ---------------- */
function formatCompact(n) {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e12) return (n / 1e12).toFixed(2) + "T";
  if (abs >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return (n / 1e3).toFixed(2) + "K";
  return String(Math.round(n));
}
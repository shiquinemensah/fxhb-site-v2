import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import "./TopLosers.css";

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

export default function TopLosers() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("Stocks");

  const wrapRef = useRef(null);
  const gridRef = useRef(null);

  const { rows, liveTime, loading } = usePerformanceMock(tab);

  // ✅ losers = sorted by changePct asc
  const losers = useMemo(() => {
    const list = Array.isArray(rows) ? [...rows] : [];
    list.sort((a, b) => (a.changePct ?? 0) - (b.changePct ?? 0));
    return list.slice(0, 6);
  }, [rows]);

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  // ✅ pass the selected card data to MarketDetail via route state
  function onRow(row) {
    navigate(`/markets/${encodeURIComponent(row.symbol)}`, {
      state: { row },
    });
  }

  return (
    <section className="tl" ref={wrapRef}>
      <div className="tl-inner">
        <header className="tl-head">
          <h2 className="tl-title">
            Top Losers <span className="tl-chev">›</span>
          </h2>

          <h3 className="tl-subtitle">
            Biggest drops <span className="tl-chevSmall">›</span>
          </h3>

          <div className="tl-tabs" role="tablist" aria-label="Top losers categories">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`tl-tab ${t === tab ? "is-active" : ""}`}
                onClick={() => onTab(t)}
                aria-selected={t === tab}
                role="tab"
              >
                {t}
              </button>
            ))}
          </div>

          <div className="tl-meta">
            <span className={`tl-dot ${loading ? "is-loading" : ""}`} />
            <span className="tl-live">Live</span>
            <span className="tl-time">{liveTime}</span>
          </div>
        </header>

        <div className="tl-grid" ref={gridRef}>
          {losers.map((r) => (
            <button
              key={r.symbol}
              className="tl-row"
              type="button"
              onClick={() => onRow(r)}   // ✅ changed
              aria-label={`Open ${r.symbol}`}
            >
              <div className="tl-left">
                <div className="tl-icon" aria-hidden="true">
                  {r.badge}
                </div>

                <div className="tl-info">
                  <div className="tl-name">{r.name}</div>
                  <div className="tl-ticker">{r.symbol}</div>
                </div>
              </div>

              <div className="tl-right">
                <div className="tl-price">
                  {Number(r.price).toFixed(r.dp)}{" "}
                  {r.unit ? <span className="tl-unit">{r.unit}</span> : null}
                </div>

                <div className={`tl-change ${r.changePct >= 0 ? "is-up" : "is-down"}`}>
                  {r.changePct >= 0 ? "+" : ""}
                  {r.changePct.toFixed(2)}%
                </div>

                <div className="tl-vol">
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

function formatCompact(n) {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  if (abs >= 1e12) return (n / 1e12).toFixed(2) + "T";
  if (abs >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return (n / 1e3).toFixed(2) + "K";
  return String(Math.round(n));
}
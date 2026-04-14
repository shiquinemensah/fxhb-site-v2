import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import "./TopGainers.css";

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

export default function TopGainers() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("Stocks");

  const wrapRef = useRef(null);
  const gridRef = useRef(null);

  const { rows, liveTime, loading } = usePerformanceMock(tab);

  // ✅ gainers = sorted by changePct desc
  const gainers = useMemo(() => {
    const list = Array.isArray(rows) ? [...rows] : [];
    list.sort((a, b) => (b.changePct ?? 0) - (a.changePct ?? 0));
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

  // ✅ Pass the selected card row to the detail page
  function onRow(row) {
    navigate(`/markets/${encodeURIComponent(row.symbol)}`, {
      state: {
        row,          // snapshot of the selected card data
        fromTab: tab, // optional: helps show where user came from
        ts: Date.now() // optional: when the navigation happened
      },
    });
  }

  return (
    <section className="tg" ref={wrapRef}>
      <div className="tg-inner">
        <header className="tg-head">
          <h2 className="tg-title">
            Top Gainers <span className="tg-chev">›</span>
          </h2>

          <h3 className="tg-subtitle">
            Biggest % moves <span className="tg-chevSmall">›</span>
          </h3>

          <div
            className="tg-tabs"
            role="tablist"
            aria-label="Top gainers categories"
          >
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`tg-tab ${t === tab ? "is-active" : ""}`}
                onClick={() => onTab(t)}
                aria-selected={t === tab}
                role="tab"
              >
                {t}
              </button>
            ))}
          </div>

          <div className="tg-meta">
            <span className={`tg-dot ${loading ? "is-loading" : ""}`} />
            <span className="tg-live">Live</span>
            <span className="tg-time">{liveTime}</span>
          </div>
        </header>

        <div className="tg-grid" ref={gridRef}>
          {gainers.map((r) => (
            <button
              key={r.symbol}
              className="tg-row"
              type="button"
              onClick={() => onRow(r)}
              aria-label={`Open ${r.symbol}`}
            >
              <div className="tg-left">
                <div className="tg-icon" aria-hidden="true">
                  {r.badge}
                </div>

                <div className="tg-info">
                  <div className="tg-name">{r.name}</div>
                  <div className="tg-ticker">{r.symbol}</div>
                </div>
              </div>

              <div className="tg-right">
                <div className="tg-price">
                  {Number(r.price).toFixed(r.dp)}{" "}
                  {r.unit ? <span className="tg-unit">{r.unit}</span> : null}
                </div>

                <div
                  className={`tg-change ${
                    r.changePct >= 0 ? "is-up" : "is-down"
                  }`}
                >
                  {r.changePct >= 0 ? "+" : ""}
                  {r.changePct.toFixed(2)}%
                </div>

                <div className="tg-vol">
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
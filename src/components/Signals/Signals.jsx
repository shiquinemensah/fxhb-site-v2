import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import "./Signals.css";
import { useSignalsMock } from "../../hooks/useSignalsMock";

const MARKET_TABS = ["Indices", "Stocks", "ETFs", "Crypto", "Forex", "Futures", "Commodities"];
const FILTERS = ["All", "Active", "Closed"];

export default function Signals() {
  const [tab, setTab] = useState("Forex");
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState(null);

  const listRef = useRef(null);
  const rightRef = useRef(null);

  const { rows, liveTime, loading } = useSignalsMock(tab);

  const filtered = useMemo(() => {
    if (filter === "All") return rows;
    return rows.filter((r) => r.status === filter.toLowerCase());
  }, [rows, filter]);

  const selected = useMemo(() => {
    return filtered.find((r) => r.id === selectedId) || filtered[0] || null;
  }, [filtered, selectedId]);

  // Animate list + right panel in on mount
  useEffect(() => {
    animateIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // When tab/filter changes, animate out then in
  function swapWithAnimation(nextTab, nextFilter) {
    const list = listRef.current;
    const right = rightRef.current;

    const targets = [
      ...(list?.querySelectorAll(".sg-row") || []),
      right,
    ].filter(Boolean);

    gsap.killTweensOf(targets);

    gsap.to(targets, {
      opacity: 0,
      y: -6,
      duration: 0.18,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => {
        if (nextTab != null) setTab(nextTab);
        if (nextFilter != null) setFilter(nextFilter);
        setSelectedId(null);

        requestAnimationFrame(() => animateIn());
      },
    });
  }

  function animateIn() {
    const list = listRef.current;
    const right = rightRef.current;
    if (!list) return;

    const rowsEls = list.querySelectorAll(".sg-row");

    gsap.killTweensOf([rowsEls, right]);

    gsap.fromTo(
      rowsEls,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.03, ease: "power2.out", overwrite: true }
    );

    if (right) {
      gsap.fromTo(
        right,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", overwrite: true }
      );
    }
  }

  function onTabClick(t) {
    if (t === tab) return;
    swapWithAnimation(t, null);
  }

  function onFilterClick(f) {
    if (f === filter) return;
    swapWithAnimation(null, f);
  }

  function onSelectRow(id) {
    setSelectedId(id);

    // subtle “select” pop
    const right = rightRef.current;
    if (right) {
      gsap.fromTo(right, { scale: 0.995 }, { scale: 1, duration: 0.22, ease: "power2.out" });
    }
  }

  return (
    <section className="sg">
      <div className="sg-inner">
        <header className="sg-head">
          <div className="sg-titleRow">
            <h2 className="sg-title">
              Signals <span className="sg-chev">›</span>
            </h2>

            <div className="sg-livePill" aria-label="Live time">
              <span className={`sg-liveDot ${loading ? "is-loading" : ""}`} aria-hidden="true" />
              <span className="sg-liveText">LIVE</span>
              <span className="sg-liveTime">{liveTime}</span>
            </div>
          </div>

          <div className="sg-tabs" role="tablist" aria-label="Markets">
            {MARKET_TABS.map((t) => (
              <button
                key={t}
                type="button"
                className={`sg-tab ${t === tab ? "is-active" : ""}`}
                onClick={() => onTabClick(t)}
                role="tab"
                aria-selected={t === tab}
              >
                {t}
              </button>
            ))}
          </div>
        </header>

        <div className="sg-body">
          {/* LEFT: table */}
          <div className="sg-left">
            <div className="sg-filters" role="tablist" aria-label="Signal filters">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  className={`sg-filter ${f === filter ? "is-active" : ""}`}
                  onClick={() => onFilterClick(f)}
                  role="tab"
                  aria-selected={f === filter}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="sg-table">
              <div className="sg-th">
                <div className="sg-thCell">ASSET</div>
                <div className="sg-thCell">SIDE</div>
                <div className="sg-thCell">OPEN</div>
                <div className="sg-thCell">PRICE</div>
              </div>

              <div className="sg-tbody" ref={listRef}>
                {filtered.slice(0, 8).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`sg-row ${selected?.id === r.id ? "is-selected" : ""}`}
                    onClick={() => onSelectRow(r.id)}
                    aria-label={`Select signal ${r.asset} ${r.side}`}
                  >
                    <div className="sg-assetCell">
                      <div className="sg-bullet" aria-hidden="true" />
                      <div className="sg-asset">{r.asset}</div>
                    </div>

                    <div className={`sg-side ${r.side === "BUY" ? "is-buy" : "is-sell"}`}>
                      {r.side}
                    </div>

                    <div className="sg-open">{r.open}</div>
                    <div className="sg-price">{r.price.toFixed(r.dp)}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: details panel */}
          <aside className="sg-right" ref={rightRef} aria-label="Signal details panel">
            {selected ? (
              <div className="sg-detail">
                <div className="sg-detailTop">
                  <div className="sg-detailAsset">{selected.asset}</div>
                  <div className={`sg-detailSide ${selected.side === "BUY" ? "is-buy" : "is-sell"}`}>
                    {selected.side}
                  </div>
                </div>

                <div className="sg-detailGrid">
                  <div className="sg-kv">
                    <div className="sg-k">Status</div>
                    <div className="sg-v">{selected.status}</div>
                  </div>
                  <div className="sg-kv">
                    <div className="sg-k">Opened</div>
                    <div className="sg-v">{selected.open}</div>
                  </div>
                  <div className="sg-kv">
                    <div className="sg-k">Price</div>
                    <div className="sg-v">{selected.price.toFixed(selected.dp)}</div>
                  </div>
                  <div className="sg-kv">
                    <div className="sg-k">Confidence</div>
                    <div className="sg-v">{selected.confidence}%</div>
                  </div>
                </div>

                <div className="sg-detailNote">
                  This panel is a placeholder — you can drop a mini chart, TP/SL, or strategy notes here.
                </div>
              </div>
            ) : (
              <div className="sg-empty">Select a signal to preview details.</div>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import "./Leaders.css";

import { useLeadersMock } from "../../hooks/useLeadersMock";

export default function Leaders() {
  const navigate = useNavigate();
  const { biggest, employers, loading } = useLeadersMock();

  const leftRef = useRef(null);
  const rightRef = useRef(null);

  useEffect(() => {
    const left = leftRef.current;
    const right = rightRef.current;
    if (!left || !right) return;

    const els = [
      ...left.querySelectorAll(".ld-row"),
      ...right.querySelectorAll(".ld-row"),
    ];

    gsap.killTweensOf(els);

    gsap.fromTo(
      els,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, stagger: 0.03, ease: "power2.out" }
    );
  }, []);

  useEffect(() => {
    // subtle refresh animation on data updates
    const left = leftRef.current;
    const right = rightRef.current;
    if (!left || !right) return;

    const els = [
      ...left.querySelectorAll(".ld-row"),
      ...right.querySelectorAll(".ld-row"),
    ];

    gsap.killTweensOf(els);
    gsap.fromTo(
      els,
      { opacity: 0.6 },
      { opacity: 1, duration: 0.25, ease: "power2.out", stagger: 0.01 }
    );
  }, [loading, biggest, employers]);

  function onRow(symbol) {
    navigate(`/markets/${encodeURIComponent(symbol)}`);
  }

  const biggestRows = useMemo(() => biggest.slice(0, 5), [biggest]);
  const employerRows = useMemo(() => employers.slice(0, 5), [employers]);

  return (
    <section className="ld">
      <div className="ld-inner">
        <div className="ld-grid">
          {/* LEFT CARD */}
          <article className="ld-card" ref={leftRef}>
            <h2 className="ld-title">World biggest companies</h2>

            <div className="ld-panel">
              <div className="ld-headRow">
                <div className="ld-colSymbol">SYMBOL</div>
                <div className="ld-colPrice">PRICE &amp; CHG</div>
                <div className="ld-colRight">MARKET CAP</div>
              </div>

              <div className="ld-rows">
                {biggestRows.map((r) => (
                  <button
                    key={r.symbol}
                    type="button"
                    className="ld-row"
                    onClick={() => onRow(r.symbol)}
                    aria-label={`Open ${r.symbol}`}
                  >
                    <div className="ld-symCell">
                      <div className="ld-logo" aria-hidden="true">
                        {r.badge}
                      </div>
                      <div className="ld-symMeta">
                        <div className="ld-name">{r.name}</div>
                        <div className="ld-chip">{r.symbol}</div>
                      </div>
                    </div>

                    <div className="ld-priceCell">
                      <div className="ld-price">
                        {r.price.toFixed(r.dp)}{" "}
                        <span className="ld-unit">{r.unit}</span>
                      </div>
                      <div className={`ld-chg ${r.changePct >= 0 ? "is-up" : "is-down"}`}>
                        {r.changePct >= 0 ? "+" : ""}
                        {r.changePct.toFixed(2)}%
                      </div>
                    </div>

                    <div className="ld-rightCell">
                      <div className="ld-rightMain">{r.marketCap}</div>
                      <div className="ld-rightSub">{r.marketCapUnit}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </article>

          {/* RIGHT CARD */}
          <article className="ld-card" ref={rightRef}>
            <h2 className="ld-title">World largest employers</h2>

            <div className="ld-panel">
              <div className="ld-headRow">
                <div className="ld-colSymbol">SYMBOL</div>
                <div className="ld-colPrice">PRICE &amp; CHG</div>
                <div className="ld-colRight">EMPLOYEES</div>
              </div>

              <div className="ld-rows">
                {employerRows.map((r) => (
                  <button
                    key={r.symbol}
                    type="button"
                    className="ld-row"
                    onClick={() => onRow(r.symbol)}
                    aria-label={`Open ${r.symbol}`}
                  >
                    <div className="ld-symCell">
                      <div className="ld-logo" aria-hidden="true">
                        {r.badge}
                      </div>
                      <div className="ld-symMeta">
                        <div className="ld-name">{r.name}</div>
                        <div className="ld-chip">{r.symbol}</div>
                      </div>
                    </div>

                    <div className="ld-priceCell">
                      <div className="ld-price">
                        {r.price.toFixed(r.dp)}{" "}
                        <span className="ld-unit">{r.unit}</span>
                      </div>
                      <div className={`ld-chg ${r.changePct >= 0 ? "is-up" : "is-down"}`}>
                        {r.changePct >= 0 ? "+" : ""}
                        {r.changePct.toFixed(2)}%
                      </div>
                    </div>

                    <div className="ld-rightCell">
                      <div className="ld-rightMain">{r.employees}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

import { useMemo, useRef, useState, useEffect } from "react";
import { gsap } from "gsap";
import "./Community.css";
import { useCommunityPicksMock } from "../../hooks/useCommunityPicksMock";

const TABS = ["Indices", "Stocks", "ETFs", "Crypto", "Forex", "Futures", "Commodities"];

export default function Community() {
  const [tab, setTab] = useState("Forex");
  const cardsRef = useRef(null);

  const { picks, liveTime, loading } = useCommunityPicksMock(tab);

  const topPicks = useMemo(() => picks.slice(0, 4), [picks]);

  function animateIn() {
    const wrap = cardsRef.current;
    if (!wrap) return;

    gsap.killTweensOf(wrap.children);
    gsap.fromTo(
      wrap.children,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, stagger: 0.06, ease: "power2.out", overwrite: true }
    );
  }

  function onTab(next) {
    if (next === tab) return;

    const wrap = cardsRef.current;
    if (!wrap) return setTab(next);

    gsap.to(wrap.children, {
      opacity: 0,
      y: -6,
      duration: 0.18,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => {
        setTab(next);
        requestAnimationFrame(animateIn);
      },
    });
  }

  useEffect(() => {
    animateIn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, loading]);

  return (
    <section className="comm">
      <div className="comm-inner">
        <header className="comm-head">
          <div className="comm-titles">
            <h2 className="comm-title">
              Community <span className="comm-chev">›</span>
            </h2>
            <h3 className="comm-subtitle">
              Picks for the week <span className="comm-chevSmall">›</span>
            </h3>
          </div>

          <div className="comm-livePill" aria-label="Live time">
            <span className={`comm-liveDot ${loading ? "is-loading" : ""}`} />
            <span className="comm-liveText">LIVE</span>
            <span className="comm-liveTime">{liveTime}</span>
          </div>
        </header>

        <div className="comm-tabs" role="tablist" aria-label="Community picks tabs">
          {TABS.map((t) => (
            <button
              key={t}
              className={`comm-tab ${t === tab ? "is-active" : ""}`}
              type="button"
              role="tab"
              aria-selected={t === tab}
              onClick={() => onTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="comm-cards" ref={cardsRef}>
          {topPicks.map((p) => (
            <article key={p.symbol} className="comm-card" aria-label={`${p.symbol} pick`}>
              <div className="comm-badge" aria-hidden="true">
                {p.badge}
              </div>

              <div className="comm-mid">
                <div className="comm-nameRow">
                  <div className="comm-name">{p.name}</div>
                </div>
                <div className="comm-priceRow">
                  <div className="comm-price">
                    {p.price.toFixed(p.dp)}
                    <span className="comm-unit">{p.unit}</span>
                  </div>
                </div>
              </div>

              <div className={`comm-change ${p.changePct >= 0 ? "is-up" : "is-down"}`}>
                {p.changePct >= 0 ? "+" : ""}
                {p.changePct.toFixed(2)}%
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

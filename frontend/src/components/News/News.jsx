import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useNavigate } from "react-router-dom";
import "./News.css";
import { useNewsMock } from "../../hooks/useNewsMock";

const TABS = ["Crypto", "Forex", "Stocks"];

export default function News() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("Crypto");
  const gridRef = useRef(null);

  const { items, liveTime, loading } = useNewsMock(tab);

  const cards = useMemo(() => items.slice(0, 9), [items]);

  function animateIn() {
    const grid = gridRef.current;
    if (!grid) return;

    gsap.killTweensOf(grid.children);
    gsap.fromTo(
      grid.children,
      { y: 10, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: "power2.out", overwrite: true }
    );
  }

  function onTab(next) {
    if (next === tab) return;

    const grid = gridRef.current;
    if (!grid) return setTab(next);

    gsap.to(grid.children, {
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

  function onOpen(item) {
    // Option A: route to internal detail page
    navigate(`/news/${encodeURIComponent(item.id)}`);

    // Option B: open external link (swap to this if you want)
    // if (item.href && item.href !== "#") window.open(item.href, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="news">
      <div className="news-inner">
        <header className="news-head">
          <div className="news-leftHead">
            <h2 className="news-title">
              {tab.toLowerCase()} news <span className="news-chev">›</span>
            </h2>

            <div className="news-tabs" role="tablist" aria-label="News categories">
              {TABS.map((t) => (
                <button
                  key={t}
                  className={`news-tab ${t === tab ? "is-active" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={t === tab}
                  onClick={() => onTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="news-livePill" aria-label="Live time">
            <span className={`news-dot ${loading ? "is-loading" : ""}`} />
            <span className="news-liveText">LIVE</span>
            <span className="news-time">{liveTime}</span>
          </div>
        </header>

        <div className="news-grid" ref={gridRef}>
          {cards.map((n) => (
            <button
              key={n.id}
              className={`news-card ${n.locked ? "is-locked" : ""}`}
              type="button"
              onClick={() => onOpen(n)}
              aria-label={n.title}
            >
              <div className="news-top">
                <div className="news-icon" aria-hidden="true">
                  {n.iconText}
                </div>

                <div className="news-meta">
                  <span className="news-ago">{n.timeLabel}</span>
                  <span className="news-dotSep">·</span>
                  <span className="news-pub">{n.publisher}</span>
                  {n.locked ? <span className="news-lock" aria-hidden="true">🔒</span> : null}
                </div>
              </div>

              <div className="news-body">
                <div className="news-text">{n.title}</div>
              </div>
            </button>
          ))}
        </div>

        <div className="news-footer">
          <button className="news-more" type="button" onClick={() => navigate("/news")}>
            Keep reading <span className="news-moreChev">›</span>
          </button>
        </div>
      </div>
    </section>
  );
}

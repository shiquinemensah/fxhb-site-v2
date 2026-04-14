import { useMemo, useRef } from "react";
import { gsap } from "gsap";
import "./EconomicCalendar.css";
import { useEconomicCalendarMock } from "../../hooks/useEconomicCalendarMock";

export default function EconomicCalendar() {
  const viewportRef = useRef(null);
  const cardRef = useRef(null);

  const { events, loading, liveTime } = useEconomicCalendarMock();

  const topEvents = useMemo(() => events.slice(0, 12), [events]);

  function stepSize() {
    const card = cardRef.current;
    if (!card) return 320;
    const styles = window.getComputedStyle(card);
    const mr = parseFloat(styles.marginRight || "0");
    return card.offsetWidth + mr;
  }

  function scrollByDir(dir) {
    const vp = viewportRef.current;
    if (!vp) return;

    const next = vp.scrollLeft + dir * stepSize();

    gsap.to(vp, {
      scrollLeft: next,
      duration: 0.55,
      ease: "power3.out",
      overwrite: true,
    });
  }

  return (
    <section className="ec">
      <div className="ec-inner">
        <header className="ec-head">
          <h2 className="ec-title">
            Economic Calendar <span className="ec-chev">›</span>
          </h2>

          <div className="ec-meta">
            <span className={`ec-dot ${loading ? "is-loading" : ""}`} />
            <span className="ec-live">LIVE</span>
            <span className="ec-time">{liveTime}</span>
          </div>
        </header>

        <div className="ec-stage" aria-label="Economic calendar slider">
          <button
            className="ec-nav ec-prev"
            type="button"
            aria-label="Previous"
            onClick={() => scrollByDir(-1)}
          >
            ‹
          </button>

          <div className="ec-viewport" ref={viewportRef}>
            <div className="ec-track">
              {topEvents.map((e, idx) => (
                <article
                  key={e.id}
                  className={`ec-card ec-${e.importance}`}
                  ref={idx === 0 ? cardRef : null}
                >
                  <div className="ec-cardTop">
                    <div className="ec-when">
                      <span className="ec-day">{e.day}</span>
                      <span className="ec-dotTiny">•</span>
                      <span className={`ec-timeChip ${e.actual === "Soon" ? "is-soon" : ""}`}>
                        {e.time}
                      </span>
                    </div>

                    <div className="ec-bars" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>

                  <div className="ec-main">
                    <div className="ec-flag" aria-hidden="true">{e.icon}</div>
                    <div className="ec-name">
                      <div className="ec-eventTitle">{e.title}</div>
                      <div className="ec-sub">{e.country}</div>
                    </div>
                  </div>

                  <div className="ec-stats">
                    <div className="ec-stat">
                      <div className="ec-k">Actual</div>
                      <div className={`ec-v ${e.actual === "Soon" ? "is-soonText" : ""}`}>
                        {e.actual}
                      </div>
                    </div>
                    <div className="ec-stat">
                      <div className="ec-k">Forecast</div>
                      <div className="ec-v">{e.forecast}</div>
                    </div>
                    <div className="ec-stat">
                      <div className="ec-k">Prior</div>
                      <div className="ec-v">{e.prior}</div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <button
            className="ec-nav ec-next"
            type="button"
            aria-label="Next"
            onClick={() => scrollByDir(1)}
          >
            ›
          </button>
        </div>

        <a className="ec-link" href="/calendar">
          See all market events <span className="ec-linkChev">›</span>
        </a>
      </div>
    </section>
  );
}

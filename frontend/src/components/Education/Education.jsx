import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { useNavigate } from "react-router-dom";
import "./Education.css";
import { useEducationMock } from "../../hooks/useEducationMock";

const TABS = ["All courses", "Trading tools", "Trading plan", "Risk Management", "Trading psychology"];

export default function Education() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("All courses");
  const [index, setIndex] = useState(0);

  const trackRef = useRef(null);
  const cardRef = useRef(null);

  const { courses, loading } = useEducationMock(tab);

  const slides = useMemo(() => courses, [courses]);
  const pageCount = Math.max(1, Math.ceil(slides.length / 2)); // show 2 cards per "page"

  // keep index valid when tab changes
  useEffect(() => {
    setIndex(0);
  }, [tab]);

  function pageWidth() {
    const card = cardRef.current;
    const track = trackRef.current;
    if (!card || !track) return 900;

    // width of one "page" = 2 cards + gap
    // We read card width from DOM so it stays responsive.
    const styles = window.getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "24");
    return card.offsetWidth * 2 + gap;
  }

  function go(nextIndex) {
    const track = trackRef.current;
    if (!track) return;

    const clamped = (nextIndex + pageCount) % pageCount;
    setIndex(clamped);

    gsap.to(track, {
      x: -(clamped * pageWidth()),
      duration: 0.6,
      ease: "power3.out",
      overwrite: true,
    });
  }

  function onPrev() {
    go(index - 1);
  }
  function onNext() {
    go(index + 1);
  }

  // when slides/resize changes, snap to correct x
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const snap = () => gsap.set(track, { x: -(index * pageWidth()) });
    snap();

    window.addEventListener("resize", snap);
    return () => window.removeEventListener("resize", snap);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, slides.length]);

  function onTabClick(t) {
    if (t === tab) return;

    // quick fade out then swap
    const track = trackRef.current;
    if (!track) return setTab(t);

    gsap.to(track, {
      opacity: 0,
      y: -6,
      duration: 0.18,
      ease: "power2.in",
      overwrite: true,
      onComplete: () => {
        setTab(t);
        gsap.fromTo(
          track,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", overwrite: true }
        );
      },
    });
  }

  function onCourse(course) {
    // You can route this to a course detail later
    // For now just go to /education
    navigate(`/education/${encodeURIComponent(course.id)}`);
  }

  return (
    <section className="edu">
      <div className="edu-inner">
        <header className="edu-head">
          <h2 className="edu-title">Free Education</h2>

          <div className="edu-tabs" role="tablist" aria-label="Education tabs">
            {TABS.map((t) => (
              <button
                key={t}
                className={`edu-tab ${t === tab ? "is-active" : ""}`}
                type="button"
                role="tab"
                aria-selected={t === tab}
                onClick={() => onTabClick(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </header>

        <div className="edu-slider" aria-label="Education slider">
          <button className="edu-nav edu-prev" type="button" aria-label="Previous" onClick={onPrev}>
            ‹
          </button>

          <div className="edu-viewport">
            <div className="edu-track" ref={trackRef}>
              {slides.map((c, i) => (
                <article
                  key={c.id}
                  className="edu-card"
                  ref={i === 0 ? cardRef : null}
                  onClick={() => onCourse(c)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Open course ${c.title}`}
                >
                  <div className="edu-media">
                    {c.image ? (
                      <img className="edu-img" src={c.image} alt="" />
                    ) : (
                      <div className="edu-mediaPh" />
                    )}
                  </div>

                  <div className="edu-body">
                    <h3 className="edu-cardTitle">{c.title}</h3>
                    <p className="edu-desc">{c.desc}</p>

                    <div className="edu-bottom">
                      <div className="edu-meta">
                        <span className="edu-chip">{c.level}</span>
                        <span className="edu-chip">{c.duration}</span>
                      </div>

                      <button className="edu-cta" type="button" onClick={(e) => { e.stopPropagation(); onCourse(c); }}>
                        View Course
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <button className="edu-nav edu-next" type="button" aria-label="Next" onClick={onNext}>
            ›
          </button>
        </div>

        <div className="edu-dots" aria-label="Slider pagination">
          {Array.from({ length: pageCount }).map((_, i) => (
            <button
              key={i}
              className={`edu-dot ${i === index ? "is-active" : ""}`}
              type="button"
              aria-label={`Go to page ${i + 1}`}
              onClick={() => go(i)}
            />
          ))}
        </div>

        <div className="edu-liveRow">
          <span className={`edu-liveDot ${loading ? "is-loading" : ""}`} />
          <span className="edu-liveText">{loading ? "Updating…" : "Updated"}</span>
        </div>
      </div>
    </section>
  );
}

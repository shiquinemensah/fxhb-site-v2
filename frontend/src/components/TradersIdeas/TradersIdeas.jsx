import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import "./TradersIdeas.css";

export default function TradersIdeas() {
  const trackRef = useRef(null);
  const viewportRef = useRef(null);

  const [index, setIndex] = useState(0);

  const ideas = useMemo(
    () => [
      {
        id: "idea-1",
        title: "The FALL Has started",
        excerpt:
          "Here is what my whales low volume has predicted. The red box has a value from top to bottom from where the falling trend will end before our next BULL RUN. Where will it end, don’t ask me, ask the WHALES but it’s within this red box. As retail traders sell for…",
        author: "FrX_Mindset",
        updated: "2hrs ago",
        comments: 21,
        likes: 179,
        img: "/test.avif",
      },
      {
        id: "idea-2",
        title: "Liquidity sweep → reversal?",
        excerpt:
          "We just printed a strong sweep into prior lows and rejected. Watching for structure shift + retest. If we confirm above the mid, I’m looking for continuation into the imbalance zone…",
        author: "FrX_Mindset",
        updated: "5hrs ago",
        comments: 14,
        likes: 92,
        img: "/test2.avif",
      },
      {
        id: "idea-3",
        title: "Session bias: London open",
        excerpt:
          "London open volatility tends to spike and fade into NY. Mapping key levels + watching for stop runs around the highs. Expecting a pullback into demand then push…",
        author: "FrX_Mindset",
        updated: "1d ago",
        comments: 31,
        likes: 201,
        img: "/test3.avif",
      },
    ],
    []
  );

  // Clamp helper
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  function getSlideMetrics() {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return { page: 1, maxIndex: 0 };

    const card = track.querySelector(".tiSlide");
    if (!card) return { page: 1, maxIndex: 0 };

    const cardW = card.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap || "0");
    const page = cardW + gap;

    const viewportW = viewport.getBoundingClientRect().width;
    const maxIndex = Math.max(0, Math.ceil((track.scrollWidth - viewportW) / page));

    return { page, maxIndex };
  }

  function goTo(nextIndex) {
    const track = trackRef.current;
    if (!track) return;

    const { page, maxIndex } = getSlideMetrics();
    const i = clamp(nextIndex, 0, maxIndex);
    setIndex(i);

    const x = -i * page;
    gsap.to(track, {
      x,
      duration: 0.55,
      ease: "power3.out",
      overwrite: true,
    });
  }

  function prev() {
    goTo(index - 1);
  }
  function next() {
    goTo(index + 1);
  }

  // Ensure position stays correct on resize
  useEffect(() => {
    const onResize = () => goTo(index);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // Drag / swipe
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    let dragging = false;
    let startX = 0;
    let startTX = 0;
    let moved = 0;

    const getTrackX = () => gsap.getProperty(track, "x") || 0;

    function pointerDown(e) {
      dragging = true;
      moved = 0;
      startX = e.clientX;
      startTX = getTrackX();
      viewport.setPointerCapture?.(e.pointerId);

      gsap.killTweensOf(track);
      viewport.classList.add("is-dragging");
    }

    function pointerMove(e) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      moved = dx;

      // bounds
      const { page, maxIndex } = getSlideMetrics();
      const minX = -maxIndex * page;
      const maxX = 0;

      const nx = clamp(startTX + dx, minX - 60, maxX + 60); // small rubber band
      gsap.set(track, { x: nx });
    }

    function pointerUp() {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove("is-dragging");

      const { page, maxIndex } = getSlideMetrics();
      const tx = getTrackX();

      // snap to closest index
      const raw = Math.round(Math.abs(tx) / page);
      const snapped = clamp(raw, 0, maxIndex);

      // swipe intent: if moved enough, advance
      const threshold = 60;
      if (moved > threshold) goTo(index - 1);
      else if (moved < -threshold) goTo(index + 1);
      else goTo(snapped);
    }

    viewport.addEventListener("pointerdown", pointerDown);
    viewport.addEventListener("pointermove", pointerMove);
    viewport.addEventListener("pointerup", pointerUp);
    viewport.addEventListener("pointercancel", pointerUp);
    viewport.addEventListener("pointerleave", pointerUp);

    return () => {
      viewport.removeEventListener("pointerdown", pointerDown);
      viewport.removeEventListener("pointermove", pointerMove);
      viewport.removeEventListener("pointerup", pointerUp);
      viewport.removeEventListener("pointercancel", pointerUp);
      viewport.removeEventListener("pointerleave", pointerUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // Initial layout
  useEffect(() => {
    gsap.set(trackRef.current, { x: 0 });
    setIndex(0);
  }, []);

  return (
    <section className="ti">
      <div className="ti-inner">
        <header className="ti-head">
          <div>
            <h2 className="ti-title">
              Traders Ideas <span className="ti-chev">›</span>
            </h2>
            <p className="ti-sub">
              Get inspiration for your next trade. Don't reinvent the wheel.
            </p>
          </div>

          <div className="ti-nav">
            <button className="ti-navBtn" type="button" aria-label="Previous" onClick={prev}>
              ‹
            </button>
            <button className="ti-navBtn" type="button" aria-label="Next" onClick={next}>
              ›
            </button>
          </div>
        </header>

        <div className="tiViewport" ref={viewportRef}>
          <div className="tiTrack" ref={trackRef}>
            {ideas.map((x) => (
              <article key={x.id} className="tiSlide">
                <div className="ti-media" aria-hidden="true">
                  {x.img ? <img className="ti-img" src={x.img} alt="" /> : null}
                </div>

                <div className="ti-body">
                  <h3 className="ti-cardTitle">{x.title}</h3>

                  <p className="ti-excerpt">{x.excerpt}</p>

                  <div className="ti-bottom">
                    <div className="ti-meta">
                      <div className="ti-author">Posted by {x.author}</div>
                      <div className="ti-updated">Updated {x.updated}</div>
                    </div>

                    <div className="ti-actions" aria-label="Idea stats">
                      <span className="ti-pill">
                        <span className="ti-dot" aria-hidden="true" />
                        {x.comments}
                      </span>
                      <span className="ti-pill">
                        <span className="ti-dot" aria-hidden="true" />
                        {x.likes}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="tiHint">Drag to scroll</div>
      </div>
    </section>
  );
}

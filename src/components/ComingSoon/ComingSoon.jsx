import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import "./ComingSoon.css";

export default function ComingSoon() {
  const wrapRef = useRef(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const big = el.querySelector(".cs-card.big");
    const mid = el.querySelector(".cs-card.mid");
    const small = el.querySelector(".cs-card.small");
    const bar = el.querySelector(".cs-bar");
    const knob = el.querySelector(".cs-knob");

    // smoother animations
    [big, mid, small, bar, knob].filter(Boolean).forEach((n) => {
      n.style.willChange = "transform, opacity";
      n.style.transformStyle = "preserve-3d";
    });

    // entrance
    gsap.fromTo(
      [small, mid, big],
      { y: 24, opacity: 0, scale: 0.98 },
      { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" }
    );

    gsap.fromTo(
      [bar, knob],
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, delay: 0.25, ease: "power3.out" }
    );

    // idle drift
    const tl = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" } });
    tl.to(big, { y: -10, duration: 3.2 }, 0)
      .to(mid, { y: -8, duration: 2.7 }, 0)
      .to(small, { y: -6, duration: 2.4 }, 0)
      .to(bar, { y: -4, duration: 2.6 }, 0)
      .to(knob, { y: -3, duration: 2.2 }, 0);

    return () => tl.kill();
  }, []);

  return (
    <section className="cs" ref={wrapRef}>
      <div className="cs-inner">
        <p className="cs-kicker">FXHB Mobile App</p>
        <h2 className="cs-title">COMING SOON</h2>

        <div className="cs-stage" aria-hidden="true">
          {/* stacked cards */}
          <div className="cs-card small" />
          <div className="cs-card mid" />
          <div className="cs-card big" />

          {/* bottom pill bar */}
          <div className="cs-bar">
            <div className="cs-knob" />
          </div>
        </div>
      </div>
    </section>
  );
}

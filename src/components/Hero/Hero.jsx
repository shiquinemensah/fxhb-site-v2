import { useEffect, useRef, useCallback } from "react";
import "./hero.css";

// 🎯 change default speed here
const DEFAULT_SPEED = 0.4; // 0.5–0.7 looks premium / cinematic

export default function Hero() {
  const videoRef = useRef(null);

  /* ===============================
     SPEED CONTROL FUNCTION
     call setSpeed(0.4) etc anywhere
  =============================== */
  const setSpeed = useCallback((rate) => {
    const v = videoRef.current;
    if (!v) return;

    // clamp for safety
    const safe = Math.max(0.1, Math.min(rate, 3));
    v.playbackRate = safe;
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const init = async () => {
      try {
        await v.play();
        setSpeed(DEFAULT_SPEED); // 👈 set initial slow motion
      } catch {}
    };

    init();

    /* ===============================
       OPTIONAL: scroll-based speed
       (feels very premium)
    =============================== */
    const handleScroll = () => {
      const progress = Math.min(window.scrollY / 800, 1);

      // 0.4 → 1.2 speed as user scrolls
      const dynamicSpeed = 0.4 + progress * 0.8;

      setSpeed(dynamicSpeed);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [setSpeed]);

  return (
    <main className="hero">
      <video
        ref={videoRef}
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        {/* ✅ Vite best practice → import OR place in /public */}
        <source src="/assets/vid1.MP4" type="video/mp4" />
      </video>

      <div className="hero-video-overlay" />

      <div className="hero-inner">
        <div className="hero-copy">
          <h1>Welcome To FXHB</h1>
          <p className="sub">
            Explore the simplicity of Forex trading, Updates &amp; Education to
            maximise profits.
          </p>

          <div className="hero-actions">
            <a className="button primary" href="#">
              Get started for free
            </a>
            <span className="hint">$0 forever, no credit card needed</span>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="orb"></div>
          <div className="planet"></div>
        </div>
      </div>

      <div className="scroll-indicator">
        <span></span>
      </div>
    </main>
  );
}
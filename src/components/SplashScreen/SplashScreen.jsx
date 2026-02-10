import { useEffect, useState } from "react";
import "./SplashScreen.css";

export default function SplashScreen({
  label = "Loading workspace",
  onDone,
  minDuration = 900,
}) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();

    function finish() {
      const elapsed = performance.now() - start;

      // ensure splash shows at least a short time (premium feel)
      const wait = Math.max(0, minDuration - elapsed);

      setTimeout(() => {
        setExiting(true);

        // match CSS fade time
        setTimeout(() => {
          onDone?.();
        }, 500);
      }, wait);
    }

    if (document.readyState === "complete") finish();
    else window.addEventListener("load", finish, { once: true });

    return () => window.removeEventListener("load", finish);
  }, [onDone, minDuration]);

  return (
    <div className={`splash ${exiting ? "is-exiting" : ""}`}>
      <div className="splash-bg" />
      <div className="splash-noise" />

      <div className="splash-ui">

        {/* Candlestick loader */}
        <div className="loading">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="bar">
              <span className="delta" />
            </div>
          ))}
        </div>

        {/* Brand */}
        <div className="splash-brand">
          <span className="splash-mark">FX</span>
          <div>
            <div className="splash-name">FXHB</div>
            <div className="splash-tag">Trading Platform</div>
          </div>
        </div>

        {/* Text */}
        <div className="splash-hint">{label}</div>
      </div>
    </div>
  );
}

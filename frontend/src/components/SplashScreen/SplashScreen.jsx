import { useEffect, useState } from "react";
import "./SplashScreen.css";
import logo from "../../assets/logo.png";

export default function SplashScreen({
  label = "Loading workspace",
  onDone,
  minDuration = 900,
  debugHold = false,
}) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (debugHold) return undefined;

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
  }, [debugHold, onDone, minDuration]);

  return (
    <div className={`splash ${exiting ? "is-exiting" : ""}`}>
      <div className="splash-bg" />
      <div className="splash-noise" />
      <div className="splash-grid" />

      <div className="splash-ui">
        <div className="splash-panel">
          <div className="splash-orbit splash-orbit--left" />
          <div className="splash-orbit splash-orbit--right" />

          <div className="splash-brand">
            <div className="splash-markWrap">
              <span className="splash-mark">
                <img src={logo} alt="FXHB logo" className="splash-logo" draggable="false" />
              </span>
              <span className="splash-markGlow" />
            </div>
            <div className="splash-sub-head">
              <div className="splash-name">FXHB</div>
              <div className="splash-tag">Wealth And Market Intelligence</div>
            </div>
          </div>

          <div className="splash-copy">
            <p className="splash-sub">
              Securing your workspace, syncing platform tools, and loading your personalized FXHB experience.
            </p>
          </div>

          <div className="splash-loader">
            <div className="splash-loaderTop">
              <span className="splash-label">{label}</span>
              <span className="splash-pct">Loading</span>
            </div>

            <div className="splash-bar">
              <div className="splash-fill splash-fill--loop" />
              <div className="splash-thumb splash-thumb--loop" />
            </div>
          </div>

          <div className="loading">
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="bar">
                <span className="delta" />
              </div>
            ))}
          </div>

          <div className="splash-hint">{label}</div>
          {debugHold ? <div className="splash-hint">Splash hold enabled for styling</div> : null}
        </div>
      </div>
    </div>
  );
}

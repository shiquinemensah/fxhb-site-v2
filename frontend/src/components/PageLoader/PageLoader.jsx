import { useEffect, useState } from "react";
import "./PageLoader.css";

/**
 * PageLoader
 * - show: boolean (controls visibility)
 * - label: optional text
 * - minDuration: ensures loader is visible briefly (prevents flash)
 * - onHidden: called after fade-out completes
 */
export default function PageLoader({
  show,
  label = "Loading",
  minDuration = 180,
  onHidden,
}) {
  const [mounted, setMounted] = useState(show);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    let t1, t2;

    if (show) {
      t1 = window.setTimeout(() => {
        setMounted(true);
        setClosing(false);
      }, 0);
      return () => window.clearTimeout(t1);
    }

    // when show becomes false:
    // keep it up for minDuration, then fade, then unmount
    t1 = window.setTimeout(() => {
      setClosing(true);
      t2 = window.setTimeout(() => {
        setMounted(false);
        setClosing(false);
        onHidden?.();
      }, 160); // must match CSS transition duration
    }, minDuration);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [show, minDuration, onHidden]);

  if (!mounted) return null;

  return (
    <div className={`plOverlay ${closing ? "plOut" : ""}`} aria-busy="true">
      <div className="plCard" role="status" aria-live="polite">
        <div className="plSpinner" aria-hidden="true" />
        <div className="plText">{label}</div>
      </div>
    </div>
  );
}

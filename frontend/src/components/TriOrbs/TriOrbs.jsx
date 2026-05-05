import "./TriOrbs.css";
import useTriOrbs from "../../hooks/useTriOrbs";

export default function TriOrbs() {
  useTriOrbs(); // animation logic

  return (
    <section className="tri-orbs" id="triOrbs">
      <div className="tri-orbs-inner">

        <header className="tri-orbs-head">
          <h2 className="tri-orbs-title">Nurturing Minds, Not Just Payouts.</h2>

          <p className="tri-orbs-sub">
            Signals, education, and execution — designed to feel effortless.
          </p>

          <button className="tri-orbs-cta">
            Explore features
          </button>
        </header>

        <div className="tri-orbs-stage">

          <div className="orb orb-left">
            <img src="src/assets/test.avif" className="orb-img" alt="" />
          </div>

          <div className="orb orb-mid">
            <img src="src/assets/test2.avif" className="orb-img" alt="" />
          </div>

          <div className="orb orb-right">
            <img src="src/assets/test3.avif" className="orb-img" alt="" />
          </div>

          <div className="tri-orbs-chip">
            <button className="chip-btn" aria-label="Previous">‹</button>
            <span className="chip-text">1/3</span>
            <button className="chip-btn" aria-label="Next">›</button>
          </div>

        </div>
      </div>
    </section>
  );
}

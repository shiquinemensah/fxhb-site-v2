import "./Walkthrough.css";
import useWalkthrough from "../../hooks/useWalkthrough";

import test1 from "../../assets/test.avif"; // swap to your real images/videos

export default function Walkthrough() {
  useWalkthrough();

  return (
    <section className="video-walkthrough" id="walkthrough">
      <div className="video-walkthrough-inner">
        <header className="vw-head">
          <h2 className="vw-title">
            Watch videos and learn how to
            <br />
            navigate FXHB step by step
          </h2>

          <p className="vw-kicker" id="vwKicker">
            How to Place Withdrawal
          </p>

          <a className="vw-cta" href="#features">
            Explore Features
          </a>
        </header>

        <div className="vw-stage" aria-label="Tutorial carousel">
          <button className="vw-nav vw-prev" type="button" aria-label="Previous">
            ‹
          </button>

          <div className="vw-track" id="vwTrack">
            <article className="vw-card" data-title="How to Place Withdrawal">
              <div className="vw-thumb">
                <img className="vw-media" src={test1} alt="How to Place Withdrawal" />
              </div>
            </article>

            <article className="vw-card is-active" data-title="Deposits & Funding">
              <div className="vw-thumb">
                <img className="vw-media" src={test1} alt="Deposits & Funding" />
              </div>
            </article>

            <article className="vw-card" data-title="Signals & Alerts">
              <div className="vw-thumb">
                <img className="vw-media" src={test1} alt="Signals & Alerts" />
              </div>
            </article>
          </div>

          <button className="vw-nav vw-next" type="button" aria-label="Next">
            ›
          </button>
        </div>

        {/* Progress bar */}
        <div className="vw-progress" aria-hidden="false">
          <div className="vw-bar" id="vwBar">
            <div className="vw-fill" id="vwFill"></div>
            <button className="vw-thumbBtn" id="vwThumb" type="button" aria-label="Scrub"></button>
          </div>
        </div>
      </div>
    </section>
  );
}

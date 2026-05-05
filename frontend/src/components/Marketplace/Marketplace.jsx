import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import "./Marketplace.css";

const ITEMS = [
  {
    key: "buy",
    title: "BUY",
    desc: "Instantly buy BTC, ETH, USDT and other cryptocurrencies,",
    cta: "Buy now",
    to: "/marketplace/buy",
  },
  {
    key: "sell",
    title: "SELL",
    desc: "Instantly sell BTC, ETH, USDT and other cryptocurrencies,",
    cta: "Sell now",
    to: "/marketplace/sell",
  },
  {
    key: "exchange",
    title: "Exchange",
    desc: "Instantly buy BTC, ETH, USDT and other cryptocurrencies,",
    cta: "Exchange now",
    to: "/marketplace/exchange",
  },
];

export default function Marketplace() {
  const navigate = useNavigate();
  const wrapRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const cards = wrap.querySelectorAll(".mp-card");
    gsap.fromTo(
      cards,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: "power3.out" }
    );

    // subtle hover lift using GSAP (optional but smooth)
    cards.forEach((card) => {
      const onEnter = () =>
        gsap.to(card, { y: -6, duration: 0.18, ease: "power2.out" });
      const onLeave = () =>
        gsap.to(card, { y: 0, duration: 0.22, ease: "power2.out" });

      card.addEventListener("mouseenter", onEnter);
      card.addEventListener("mouseleave", onLeave);

      return () => {
        card.removeEventListener("mouseenter", onEnter);
        card.removeEventListener("mouseleave", onLeave);
      };
    });
  }, []);

  return (
    <section className="mp" ref={wrapRef}>
      <div className="mp-inner">
        <header className="mp-head">
          <h2 className="mp-title">
            Marketplace <span className="mp-chev">›</span>
          </h2>
        </header>

        <div className="mp-grid">
          {ITEMS.map((it) => (
            <article key={it.key} className="mp-card">
              <div className="mp-circle" aria-hidden="true">
                <span className="mp-circleText">{it.title}</span>
              </div>

              <p className="mp-desc">{it.desc}</p>

              <button
                className="mp-btn"
                type="button"
                onClick={() => navigate(it.to)}
                aria-label={`${it.title} now`}
              >
                {it.cta}
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

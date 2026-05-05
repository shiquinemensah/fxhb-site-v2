import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import "./TelegramPortal.css";

const TELEGRAM_URL = import.meta.env.VITE_TELEGRAM_URL || "https://t.me/fxhbcommunity";

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M20.6 4.4 3.9 10.84c-1.14.46-1.13 1.1-.21 1.38l4.29 1.34 1.66 5.2c.2.57.1.8.7.8.46 0 .66-.21.91-.46l2.08-2.02 4.32 3.19c.79.44 1.36.21 1.56-.73l2.84-13.38c.29-1.15-.44-1.67-1.46-1.2ZM8.66 13.25l9.95-6.28c.5-.3.95-.14.57.19l-8.52 7.7-.33 3.61-1.67-5.22Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function TelegramPortal() {
  const rootRef = useRef(null);
  const coinRef = useRef(null);
  const glowRef = useRef(null);
  const beaconRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const coin = coinRef.current;
    const glow = glowRef.current;
    const beacon = beaconRef.current;
    if (!root || !coin || !glow || !beacon) return undefined;

    const ctx = gsap.context(() => {
      gsap.set([coin, glow, beacon], { transformOrigin: "50% 50%" });

      gsap.to(coin, {
        y: -6,
        rotation: 4,
        duration: 2.4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });

      gsap.to(glow, {
        scale: 1.08,
        opacity: 0.84,
        duration: 2.1,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
      gsap.set(beacon, { opacity: 1, x: 0 });

      const onEnter = () => {
        gsap.to(coin, {
          scale: 1.04,
          duration: 0.2,
          ease: "power2.out",
          overwrite: true,
        });
        gsap.to(glow, {
          scale: 1.14,
          opacity: 0.92,
          duration: 0.2,
          ease: "power2.out",
          overwrite: true,
        });
      };

      const onLeave = () => {
        gsap.to(coin, {
          scale: 1,
          duration: 0.2,
          ease: "power2.out",
          overwrite: true,
        });
        gsap.to(glow, {
          scale: 1.08,
          opacity: 0.82,
          duration: 0.2,
          ease: "power2.out",
          overwrite: true,
        });
      };

      root.addEventListener("pointerenter", onEnter);
      root.addEventListener("pointerleave", onLeave);

      return () => {
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointerleave", onLeave);
      };
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <a
        ref={rootRef}
        className="tgPortal"
        href={TELEGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Open FXHB Telegram group"
      >
        <span ref={glowRef} className="tgPortalGlow" aria-hidden="true" />
        <span ref={coinRef} className="tgPortalCoin" aria-hidden="true">
          <span className="tgPortalCoinFace">
            <TelegramIcon />
          </span>
        </span>
        <span className="tgPortalText">
          <strong>Join Telegram</strong>
          <small>Live group chat</small>
        </span>
      </a>

    </>
  );
}

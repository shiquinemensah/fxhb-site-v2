import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "../styles/premiumGlass.css";

gsap.registerPlugin(ScrollTrigger);

export function usePremiumMotion(rootRef, options = {}) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const hero = root.querySelector("[data-premium-hero]");
    const cards = root.querySelectorAll("[data-premium-card]");

    const ctx = gsap.context(() => {
      const baseDelay = options.delay ?? 0.42;

      if (hero) {
        gsap.fromTo(
          hero,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            delay: baseDelay,
            ease: "power2.out",
          },
        );
      }

      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.34,
            delay: baseDelay + (index < 6 ? index * 0.03 : 0),
            ease: "power2.out",
            scrollTrigger: {
              trigger: card,
              start: options.start || "top 92%",
              once: true,
            },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, [options.delay, options.start, rootRef]);
}

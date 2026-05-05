import { useEffect } from "react";
import { gsap } from "gsap";

export default function useWalkthrough() {
  useEffect(() => {
    const track = document.getElementById("vwTrack");
    const prev = document.querySelector(".vw-prev");
    const next = document.querySelector(".vw-next");
    const fill = document.getElementById("vwFill");
    const thumb = document.getElementById("vwThumb");
    const bar = document.getElementById("vwBar");
    const kicker = document.getElementById("vwKicker");

    if (!track || !fill || !thumb || !bar) return;

    const cards = Array.from(track.querySelectorAll(".vw-card"));
    if (cards.length < 2) return;

    // In dev StrictMode, effect may mount/unmount twice.
    // We'll keep everything removable/clean.
    let index = Math.min(1, cards.length - 1);
    const GAP = 360; // spacing between cards (reduce to tighten)

    // Ensure GSAP owns transforms; center using percent to avoid CSS conflicts
    cards.forEach((card) => {
      gsap.set(card, { xPercent: -50, yPercent: -50 });
    });

    const setKicker = () => {
      if (!kicker) return;
      const title = cards[index]?.dataset?.title;
      if (title) kicker.textContent = title;
    };

    const layout = () => {
      cards.forEach((c) => c.classList.remove("is-active"));
      cards[index].classList.add("is-active");

      cards.forEach((card, i) => {
        const dx = (i - index) * GAP;
        const active = i === index;

        gsap.to(card, {
          x: dx,
          y: active ? 0 : 12,
          scale: active ? 1 : 0.92,
          opacity: active ? 1 : 0.72,
          duration: 0.65,
          ease: "power3.out",
          overwrite: true,
        });
      });

      const p = index / (cards.length - 1);
      const pct = `${p * 100}%`;

      gsap.to(fill, { width: pct, duration: 0.45, ease: "power2.out", overwrite: true });
      gsap.to(thumb, { left: pct, duration: 0.45, ease: "power2.out", overwrite: true });

      setKicker();
    };

    const go = (to) => {
      index = Math.max(0, Math.min(cards.length - 1, to));
      layout();
    };

    // Buttons
    const onPrev = () => go(index - 1);
    const onNext = () => go(index + 1);

    prev?.addEventListener("click", onPrev);
    next?.addEventListener("click", onNext);

    // Click progress bar to jump
    const onBarClick = (e) => {
      const r = bar.getBoundingClientRect();
      const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
      const p = x / r.width;
      go(Math.round(p * (cards.length - 1)));
    };
    bar.addEventListener("click", onBarClick);

    // Drag thumb to scrub
    let dragging = false;

    const onThumbDown = (e) => {
      dragging = true;
      thumb.setPointerCapture?.(e.pointerId);
    };

    const onMove = (e) => {
      if (!dragging) return;
      const r = bar.getBoundingClientRect();
      const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
      const p = x / r.width;
      go(Math.round(p * (cards.length - 1)));
    };

    const onUp = () => {
      dragging = false;
    };

    thumb.addEventListener("pointerdown", onThumbDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    // Mobile swipe (track)
    let sx = 0;
    const onTouchStart = (e) => (sx = e.touches[0].clientX);
    const onTouchEnd = (e) => {
      const ex = e.changedTouches[0].clientX;
      const dx = ex - sx;
      if (Math.abs(dx) < 40) return;
      dx < 0 ? go(index + 1) : go(index - 1);
    };

    track.addEventListener("touchstart", onTouchStart, { passive: true });
    track.addEventListener("touchend", onTouchEnd);

    // Init
    layout();

    // Cleanup
    return () => {
      prev?.removeEventListener("click", onPrev);
      next?.removeEventListener("click", onNext);
      bar.removeEventListener("click", onBarClick);

      thumb.removeEventListener("pointerdown", onThumbDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);

      track.removeEventListener("touchstart", onTouchStart);
      track.removeEventListener("touchend", onTouchEnd);

      // Kill tweens created by this effect
      gsap.killTweensOf(cards);
      gsap.killTweensOf(fill);
      gsap.killTweensOf(thumb);
    };
  }, []);
}

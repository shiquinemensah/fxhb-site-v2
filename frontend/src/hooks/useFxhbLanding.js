import { useEffect } from "react";
import { gsap } from "gsap";

export default function useFxhbLanding() {
  useEffect(() => {
    // ------------------------------
    // Cmd+K focus search
    // ------------------------------
    const searchInput = document.getElementById("searchInput");
    const onKeyDown = (e) => {
      const isMac = navigator.platform.toLowerCase().includes("mac");
      const mod = isMac ? e.metaKey : e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInput?.focus();
      }
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);

    // ---------------------------
    // Drawer + Hamburger
    // ---------------------------
    const burgerBtn = document.getElementById("burger");
    const drawer = document.getElementById("drawer");
    const overlay = document.getElementById("drawerOverlay");

    const openDrawer = () => {
      if (!burgerBtn || !drawer || !overlay) return;
      burgerBtn.classList.add("active");
      drawer.classList.add("open");
      overlay.classList.add("open");
      burgerBtn.setAttribute("aria-label", "Close menu");
      burgerBtn.setAttribute("aria-expanded", "true");
      drawer.setAttribute("aria-hidden", "false");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    const closeDrawer = () => {
      if (!burgerBtn || !drawer || !overlay) return;
      burgerBtn.classList.remove("active");
      drawer.classList.remove("open");
      overlay.classList.remove("open");
      burgerBtn.setAttribute("aria-label", "Open menu");
      burgerBtn.setAttribute("aria-expanded", "false");
      drawer.setAttribute("aria-hidden", "true");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    const toggleDrawer = () => {
      if (!drawer) return;
      drawer.classList.contains("open") ? closeDrawer() : openDrawer();
    };

    burgerBtn?.addEventListener("click", toggleDrawer);
    overlay?.addEventListener("click", closeDrawer);

    // ---------------------------
    // Fake Ticker
    // ---------------------------
    const tickerData = [
      { symbol: "BTC", price: 43820 },
      { symbol: "ETH", price: 2280 },
      { symbol: "SOL", price: 104 },
      { symbol: "ADA", price: 0.62 },
      { symbol: "TSLA", price: 248 },
      { symbol: "AAPL", price: 191 },
      { symbol: "NVDA", price: 602 },
      { symbol: "SPX", price: 4821 },
    ];

    const tickerTrack = document.getElementById("tickerTrack");
    const buildTicker = () => {
      if (!tickerTrack) return;
      tickerTrack.innerHTML = "";
      const items = [...tickerData, ...tickerData];

      items.forEach((item) => {
        const change = (Math.random() - 0.5) * 4;
        const newPrice = (item.price + change).toFixed(2);

        const el = document.createElement("div");
        el.className = "ticker-item";
        el.innerHTML = `
          <span>${item.symbol}</span>
          <span class="ticker-price">${newPrice}</span>
          <span class="${change >= 0 ? "up" : "down"}">
            ${change >= 0 ? "+" : ""}${change.toFixed(2)}
          </span>
        `;
        tickerTrack.appendChild(el);
      });
    };

    buildTicker();
    const tickerInterval = window.setInterval(buildTicker, 4000);

    // ---------------------------
    // Tri-orbs chip controls
    // ---------------------------
    const tri = document.getElementById("triOrbs");
    const triStage = document.querySelector(".tri-orbs-stage");
    if (tri && triStage) {
      const left = tri.querySelector(".orb-left");
      const mid = tri.querySelector(".orb-mid");
      const right = tri.querySelector(".orb-right");
      const prevBtn = tri.querySelector('.chip-btn[aria-label="Previous"]');
      const nextBtn = tri.querySelector('.chip-btn[aria-label="Next"]');
      const label = tri.querySelector(".chip-text");

      if (left && mid && right && prevBtn && nextBtn && label) {
        const orbs = [left, mid, right];
        let idx = 1;
        const GAP = 160;

        orbs.forEach((el) => {
          el.style.willChange = "transform";
          el.style.transformStyle = "preserve-3d";
        });

        const layouts = [
          [
            { scale: 1.12, x: -GAP, opacity: 1 },
            { scale: 0.92, x: 0, opacity: 0.82 },
            { scale: 0.98, x: GAP, opacity: 0.9 },
          ],
          [
            { scale: 0.92, x: -GAP, opacity: 0.82 },
            { scale: 1.18, x: 0, opacity: 1 },
            { scale: 0.98, x: GAP, opacity: 0.9 },
          ],
          [
            { scale: 0.92, x: -GAP, opacity: 0.82 },
            { scale: 0.98, x: 0, opacity: 0.9 },
            { scale: 1.12, x: GAP, opacity: 1 },
          ],
        ];

        const update = () => {
          label.textContent = `${idx + 1}/3`;
          layouts[idx].forEach((cfg, i) => {
            gsap.to(orbs[i], { ...cfg, duration: 0.6, ease: "power3.out", overwrite: true });
          });
        };

        prevBtn.addEventListener("click", () => {
          idx = (idx - 1 + 3) % 3;
          update();
        });
        nextBtn.addEventListener("click", () => {
          idx = (idx + 1) % 3;
          update();
        });

        // subtle float
        gsap.to(left, { y: -12, duration: 4.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to(mid, { y: -16, duration: 5.0, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to(right, { y: -10, duration: 4.0, repeat: -1, yoyo: true, ease: "sine.inOut" });

        // mouse parallax
        const strength = 12;
        const onMove = (e) => {
          const r = triStage.getBoundingClientRect();
          const mx = (e.clientX - r.left) / r.width - 0.5;
          const my = (e.clientY - r.top) / r.height - 0.5;
          orbs.forEach((orb, i) => {
            const depth = (i + 1) / orbs.length;
            gsap.to(orb, {
              x: (layouts[idx][i].x || 0) + mx * strength * depth,
              y: (layouts[idx][i].y || 0) + my * strength * depth,
              duration: 0.35,
              ease: "power2.out",
              overwrite: true,
            });
          });
        };
        const onLeave = () => update();

        triStage.addEventListener("mousemove", onMove);
        triStage.addEventListener("mouseleave", onLeave);

        update();
      }
    }

    // ---------------------------
    // Walkthrough carousel
    // ---------------------------
    const vwTrack = document.getElementById("vwTrack");
    const vwPrev = document.querySelector(".vw-prev");
    const vwNext = document.querySelector(".vw-next");
    const vwFill = document.getElementById("vwFill");
    const vwThumb = document.getElementById("vwThumb");
    const vwBar = document.getElementById("vwBar");

    if (vwTrack && vwFill && vwThumb && vwBar) {
      const cards = Array.from(vwTrack.querySelectorAll(".vw-card"));
      let index = 1;
      const GAP = 360;

      // center using GSAP percent (avoids CSS transform conflicts)
      cards.forEach((card) => gsap.set(card, { xPercent: -50, yPercent: -50 }));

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
        gsap.to(vwFill, { width: pct, duration: 0.45, ease: "power2.out", overwrite: true });
        gsap.to(vwThumb, { left: pct, duration: 0.45, ease: "power2.out", overwrite: true });
      };

      const go = (to) => {
        index = Math.max(0, Math.min(cards.length - 1, to));
        layout();
      };

      vwPrev?.addEventListener("click", () => go(index - 1));
      vwNext?.addEventListener("click", () => go(index + 1));

      vwBar.addEventListener("click", (e) => {
        const r = vwBar.getBoundingClientRect();
        const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
        go(Math.round((x / r.width) * (cards.length - 1)));
      });

      let dragging = false;
      vwThumb.addEventListener("pointerdown", (e) => {
        dragging = true;
        vwThumb.setPointerCapture?.(e.pointerId);
      });
      window.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        const r = vwBar.getBoundingClientRect();
        const x = Math.max(0, Math.min(r.width, e.clientX - r.left));
        go(Math.round((x / r.width) * (cards.length - 1)));
      });
      window.addEventListener("pointerup", () => (dragging = false));

      layout();
    }

    // ---------------------------
    // Candlestick canvas background
    // (If you already have a working version, we can paste it in here next.
    // For now, keep your current code, but in React it's best to isolate it.)
    // ---------------------------

    // CLEANUP
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      burgerBtn?.removeEventListener("click", toggleDrawer);
      overlay?.removeEventListener("click", closeDrawer);
      window.clearInterval(tickerInterval);
      // Note: if you add gsap.ticker.add(render), also remove it here.
    };
  }, []);
}

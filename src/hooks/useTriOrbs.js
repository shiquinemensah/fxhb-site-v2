import { useEffect } from "react";
import gsap from "gsap";

export default function useTriOrbs() {
  useEffect(() => {
    const stage = document.getElementById("triOrbs");
    if (!stage) return;

    const left = stage.querySelector(".orb-left");
    const mid = stage.querySelector(".orb-mid");
    const right = stage.querySelector(".orb-right");

    const prevBtn = stage.querySelector('[aria-label="Previous"]');
    const nextBtn = stage.querySelector('[aria-label="Next"]');
    const label = stage.querySelector(".chip-text");

    const orbs = [left, mid, right];

    let index = 1;

    // floating animation
    gsap.to(mid, { y: -18, repeat: -1, yoyo: true, duration: 5, ease: "sine.inOut" });
    gsap.to(left, { y: -12, repeat: -1, yoyo: true, duration: 4.2, ease: "sine.inOut" });
    gsap.to(right, { y: -14, repeat: -1, yoyo: true, duration: 4.6, ease: "sine.inOut" });

    const layouts = [
      [
        { scale: 1.15, x: -240 },
        { scale: 0.85, x: 0 },
        { scale: 0.9, x: 240 }
      ],
      [
        { scale: 0.85, x: -240 },
        { scale: 1.2, x: 0 },
        { scale: 0.9, x: 240 }
      ],
      [
        { scale: 0.85, x: -240 },
        { scale: 0.9, x: 0 },
        { scale: 1.15, x: 240 }
      ]
    ];

    function update() {
      label.textContent = `${index + 1}/3`;

      layouts[index].forEach((cfg, i) => {
        gsap.to(orbs[i], {
          ...cfg,
          duration: 0.6,
          ease: "power3.out"
        });
      });
    }

    prevBtn?.addEventListener("click", () => {
      index = (index - 1 + 3) % 3;
      update();
    });

    nextBtn?.addEventListener("click", () => {
      index = (index + 1) % 3;
      update();
    });

    update();

  }, []);
}

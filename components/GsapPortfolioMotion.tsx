"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const SECTION_IDS = [
  "#projects",
  "#experience",
  "#certifications",
  "#blogs-articles",
  "#contact",
];

/**
 * Portfolio-wide GSAP ScrollTrigger motion coordinator:
 * - Reversible smooth header reveals + subtle scrubbed parallax across all main sections
 * - Preserves HeroAboutStage pinned choreography and section-specific scroll handlers
 * - Keeps ScrollTrigger positions synced as async API content hydrates via debounced ResizeObserver
 * - Respects prefers-reduced-motion automatically via gsap.matchMedia()
 */
export default function GsapPortfolioMotion() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    let refreshTimer: ReturnType<typeof setTimeout> | null = null;
    let resizeObs: ResizeObserver | null = null;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        SECTION_IDS.forEach((selector) => {
          const section = document.querySelector<HTMLElement>(selector);
          if (!section) return;

          const heading = section.querySelector<HTMLElement>("h2");
          const headerBlock = heading?.parentElement;

          if (headerBlock) {
            gsap.fromTo(
              headerBlock,
              { autoAlpha: 0, y: 26 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.82,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: section,
                  start: "top 88%",
                  toggleActions: "play none none reverse",
                },
              }
            );
          }

          if (heading) {
            gsap.fromTo(
              heading,
              { y: 10 },
              {
                y: -10,
                ease: "none",
                scrollTrigger: {
                  trigger: section,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.75,
                },
              }
            );
          }
        });
      });

      // Keep ScrollTrigger measurements accurate as async DB sections populate
      const mainEl = document.querySelector("main");
      if (mainEl && typeof ResizeObserver !== "undefined") {
        let lastHeight = mainEl.scrollHeight;
        resizeObs = new ResizeObserver(() => {
          const nextHeight = mainEl.scrollHeight;
          if (Math.abs(nextHeight - lastHeight) < 8) return;
          lastHeight = nextHeight;
          if (refreshTimer) clearTimeout(refreshTimer);
          refreshTimer = setTimeout(() => {
            ScrollTrigger.refresh();
          }, 180);
        });
        resizeObs.observe(mainEl);
      }

      // Initial refresh after first paint
      refreshTimer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 350);

      return () => {
        if (refreshTimer) clearTimeout(refreshTimer);
        resizeObs?.disconnect();
        ctx.revert();
      };
    });

    return () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      resizeObs?.disconnect();
      mm.revert();
    };
  }, []);

  return null;
}

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./Certifications.module.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export interface SlidingCardEntry {
  key: string;
  node: React.ReactNode;
}

export interface StepTransitionState {
  exiting: { entry: SlidingCardEntry; fromSlot: number };
  shifting: { entry: SlidingCardEntry; fromSlot: number; toSlot: number } | null;
  entering: { entry: SlidingCardEntry; toSlot: number };
  incomingPeek?: SlidingCardEntry | null;
  direction: 1 | -1;
  nonce: number;
}

interface ClotheslineStageProps {
  items: SlidingCardEntry[];
  peekEntry?: SlidingCardEntry | null;
  transition: StepTransitionState | null;
  onTransitionComplete: () => void;
  canStep: boolean;
  isAdmin?: boolean;
  uidPrefix: string;
  layoutVersion?: number;
  onSwipeNext: () => void;
  onSwipePrev: () => void;
}

const LOOP_HEIGHT_PX = 28;
const CARD_GAP_PX = 36;
const MAX_DESKTOP_CARD_W = 374;
const PEEK_T = 1.105;
const PEEK_OPACITY = 0.3;

/**
 * Exact quadratic Bezier curve Y for the clothesline SVG:
 * path d="M 0 6 Q 600 46 1200 6" inside height = 46px.
 */
function getCurveY(t: number): number {
  return 6 + 80 * t * (1 - t);
}

function getLayoutMetrics(stageWidth: number, slotCount: number) {
  const safeW = Math.max(300, stageWidth);
  const isTwoUp = slotCount >= 2 && safeW >= 640;
  const cardWidth = isTwoUp
    ? Math.min(MAX_DESKTOP_CARD_W, Math.floor((safeW - CARD_GAP_PX - 64) / 2))
    : Math.min(MAX_DESKTOP_CARD_W, Math.floor(safeW - 32));

  const restTs: number[] = [];
  if (isTwoUp) {
    const halfSpan = (cardWidth / 2 + CARD_GAP_PX / 2) / safeW;
    restTs.push(0.5 - halfSpan, 0.5 + halfSpan);
  } else {
    restTs.push(0.5);
  }

  return { safeW, cardWidth, restTs, isTwoUp };
}

function ConnectingLoopSvg({ idSuffix }: { idSuffix: string }) {
  const outerGradId = `cl-eyelet-outer-${idSuffix}`;
  const innerGradId = `cl-eyelet-inner-${idSuffix}`;

  return (
    <svg
      className={styles.connectingLoopSvg}
      viewBox="0 0 56 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={outerGradId}
          x1="21"
          y1="40"
          x2="35"
          y2="55"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#f3f4f7" />
          <stop offset="32%" stopColor="#a7aab5" />
          <stop offset="68%" stopColor="#484b54" />
          <stop offset="100%" stopColor="#ced1da" />
        </linearGradient>
        <linearGradient
          id={innerGradId}
          x1="34"
          y1="54"
          x2="22"
          y2="41"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#d8dae2" />
          <stop offset="50%" stopColor="#3c3f47" />
          <stop offset="100%" stopColor="#17181d" />
        </linearGradient>
      </defs>

      <circle cx="28.7" cy="49.2" r="7.4" fill="rgba(0, 0, 0, 0.4)" />
      <circle
        cx="28"
        cy="48"
        r="7.1"
        fill={`url(#${outerGradId})`}
        stroke="rgba(255, 255, 255, 0.28)"
        strokeWidth="0.55"
      />
      <circle cx="28" cy="48" r="4.8" fill={`url(#${innerGradId})`} />
      <circle cx="28" cy="48" r="3.3" fill="var(--card-hole-bg)" />
      <path
        d="M 22.9 45.3 A 5.7 5.7 0 0 1 30.2 42.4"
        stroke="rgba(255, 255, 255, 0.78)"
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      <path
        d="M 26.6 47.4 C 24.4 36.0, 24.2 19.5, 27.6 5.2 C 30.8 18.8, 31.4 35.4, 29.3 47.4"
        stroke="var(--card-string-shadow)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(1.2, 1.4)"
      />
      <path
        d="M 26.5 47.2 C 24.4 35.8, 24.3 19.4, 27.8 5.2 C 31.0 18.6, 31.5 35.2, 29.4 47.2"
        stroke="var(--card-string-base)"
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M 26.5 47.2 C 24.4 35.8, 24.3 19.4, 27.8 5.2 C 31.0 18.6, 31.5 35.2, 29.4 47.2"
        stroke="var(--card-string-highlight)"
        strokeWidth="0.9"
        strokeDasharray="1.8 2.2"
        strokeLinecap="round"
      />

      <path
        d="M 25.0 7.4 Q 28.0 4.2 31.0 7.6"
        stroke="var(--card-string-shadow)"
        strokeWidth="2.9"
        strokeLinecap="round"
        transform="translate(0.5, 1.0)"
      />
      <path
        d="M 25.0 7.0 Q 28.0 3.8 31.0 7.2"
        stroke="var(--card-string-base)"
        strokeWidth="2.7"
        strokeLinecap="round"
      />
      <path
        d="M 25.7 6.7 Q 28.0 4.3 30.3 6.9"
        stroke="var(--card-string-highlight)"
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      <path
        d="M 23.4 34.4 Q 28.0 32.2 32.6 34.6"
        stroke="var(--card-string-shadow)"
        strokeWidth="2.4"
        strokeLinecap="round"
        transform="translate(0.4, 0.9)"
      />
      <path
        d="M 23.4 34.1 Q 28.0 31.9 32.6 34.3"
        stroke="var(--card-string-base)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ClotheslineStage({
  items,
  peekEntry = null,
  transition,
  onTransitionComplete,
  canStep,
  isAdmin = false,
  uidPrefix,
  layoutVersion = 0,
  onSwipeNext,
  onSwipePrev,
}: ClotheslineStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [stageWidth, setStageWidth] = useState(1120);
  const [stageHeight, setStageHeight] = useState(460);
  const [equalCardHeight, setEqualCardHeight] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const isAnimatingSlideRef = useRef<boolean>(false);
  const activeTlRef = useRef<gsap.core.Timeline | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  // Measure live stage width synchronously before first paint + on resize
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const initialW = Math.round(el.getBoundingClientRect().width);
    if (initialW > 0) {
      setStageWidth((prev) => (prev === initialW ? prev : initialW));
    }
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) {
        const rounded = Math.round(w);
        setStageWidth((prev) => (prev === rounded ? prev : rounded));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Measure unrotated target height immediately on frame 0 (no 2-step timer jumps & immune to swing rotation)
  const measureActiveHeight = useCallback(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const activeWraps = Array.from(
      trackEl.querySelectorAll<HTMLElement>("[data-slide-role='active']")
    );
    const allWraps = Array.from(
      trackEl.querySelectorAll<HTMLElement>(
        "[data-slide-role='active'], [data-slide-role='outgoing']"
      )
    );
    if (activeWraps.length === 0) return;

    const prevVars = allWraps.map((w) => w.style.getPropertyValue("--equal-card-h"));
    allWraps.forEach((w) => w.style.removeProperty("--equal-card-h"));

    const getCardHeights = (w: HTMLElement) => {
      const article = w.querySelector<HTMLElement>("article");
      if (!article) return { collapsed: 0, target: 0 };
      const reveal = article.querySelector<HTMLElement>(
        "[data-inline-cert-reveal='true']"
      );
      if (!reveal) {
        return { collapsed: article.offsetHeight, target: article.offsetHeight };
      }
      const currentRevealH = reveal.offsetHeight;
      const currentMt = parseFloat(getComputedStyle(reveal).marginTop) || 0;
      const collapsed = Math.max(0, article.offsetHeight - currentRevealH - currentMt);
      const isExpanded = article.getAttribute("data-cert-expanded") === "true";
      const inner = reveal.querySelector<HTMLElement>("[data-inline-cert-inner='true']");
      const fullRevealH = inner ? inner.scrollHeight : 0;
      const target = isExpanded ? collapsed + fullRevealH + 12 : collapsed;
      return { collapsed, target };
    };

    const activeMetrics = activeWraps.map(getCardHeights);
    const allMetrics = allWraps.map(getCardHeights);

    allWraps.forEach((w, i) => {
      if (prevVars[i]) w.style.setProperty("--equal-card-h", prevVars[i]);
    });

    const maxCollapsed = Math.max(...activeMetrics.map((m) => m.collapsed), 0);
    const maxVisibleTarget = Math.max(
      ...allMetrics.map((m) => m.target),
      maxCollapsed,
      0
    );

    if (maxCollapsed > 0) {
      setEqualCardHeight((prev) =>
        activeWraps.length >= 2
          ? prev === maxCollapsed
            ? prev
            : maxCollapsed
          : null
      );
      const nextStageH = maxVisibleTarget + 112;
      setStageHeight((prev) => (prev === nextStageH ? prev : nextStageH));
    }
  }, []);

  // Position active cards directly on the curve BEFORE measuring height so cardWidth is exact
  useLayoutEffect(() => {
    if (transition) {
      measureActiveHeight();
      return;
    }
    const trackEl = trackRef.current;
    if (!trackEl) return;

    const activeWraps = Array.from(
      trackEl.querySelectorAll<HTMLElement>("[data-slide-role='active']")
    );
    const { safeW, cardWidth, restTs, isTwoUp } = getLayoutMetrics(
      stageWidth,
      activeWraps.length
    );

    activeWraps.forEach((wrap, i) => {
      const t = restTs[i] ?? 0.5;
      gsap.set(wrap, {
        x: t * safeW - cardWidth / 2,
        y: getCurveY(t) + LOOP_HEIGHT_PX,
        width: cardWidth,
        opacity: 1,
        force3D: true,
      });
    });

    const peekWrap = trackEl.querySelector<HTMLElement>("[data-slide-role='peek']");
    if (peekWrap && isTwoUp && safeW >= 920) {
      gsap.set(peekWrap, {
        x: PEEK_T * safeW - cardWidth / 2,
        y: getCurveY(PEEK_T) + LOOP_HEIGHT_PX,
        width: cardWidth,
        opacity: PEEK_OPACITY,
        force3D: true,
      });
    }

    measureActiveHeight();
  }, [stageWidth, items, peekEntry, transition, layoutVersion, measureActiveHeight]);

  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    let cancelled = false;
    const imgs = Array.from(trackEl.querySelectorAll("img"));
    imgs.forEach((img) => img.addEventListener("load", measureActiveHeight));
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureActiveHeight();
      });
    }
    return () => {
      cancelled = true;
      imgs.forEach((img) => img.removeEventListener("load", measureActiveHeight));
    };
  }, [items, measureActiveHeight]);

  // 1-by-1 curve-locked GSAP step animation:
  // 1 card glides off one side, the remaining card shifts along the wire, 1 new card glides in!
  useLayoutEffect(() => {
    if (!transition) return;
    const trackEl = trackRef.current;
    if (!trackEl) return;

    activeTlRef.current?.kill();
    isAnimatingSlideRef.current = true;

    const slotCount = transition.shifting ? 2 : 1;
    const { safeW, cardWidth, restTs, isTwoUp } = getLayoutMetrics(stageWidth, slotCount);
    const dir = transition.direction; // +1 = Next (move left), -1 = Prev (move right)
    const hadRightPeek = isTwoUp && safeW >= 920 && canStep;

    const exitTargetT = dir === 1 ? -0.26 : hadRightPeek ? PEEK_T : 1.26;
    const enterStartT = dir === 1 ? (hadRightPeek ? PEEK_T : 1.26) : -0.26;

    const exitingEl = trackEl.querySelector<HTMLElement>("[data-step-part='exiting']");
    const shiftingEl = trackEl.querySelector<HTMLElement>("[data-step-part='shifting']");
    const enteringEl = trackEl.querySelector<HTMLElement>("[data-step-part='entering']");
    const incomingPeekEl = trackEl.querySelector<HTMLElement>("[data-step-part='incoming-peek']");

    const placeOnCurve = (el: HTMLElement, t: number) => {
      gsap.set(el, {
        x: t * safeW - cardWidth / 2,
        y: getCurveY(t) + LOOP_HEIGHT_PX,
        width: cardWidth,
        force3D: true,
      });
    };

    if (exitingEl) {
      const startT = restTs[transition.exiting.fromSlot] ?? 0.5;
      placeOnCurve(exitingEl, startT);
      gsap.set(exitingEl, { opacity: 1 });
    }

    if (shiftingEl && transition.shifting) {
      const startT = restTs[transition.shifting.fromSlot] ?? 0.5;
      placeOnCurve(shiftingEl, startT);
      gsap.set(shiftingEl, { opacity: 1 });
    }

    if (enteringEl) {
      placeOnCurve(enteringEl, enterStartT);
      gsap.set(enteringEl, { opacity: dir === 1 && hadRightPeek ? PEEK_OPACITY : 0 });
      const asm = enteringEl.querySelector<HTMLElement>("[data-hanging-assembly='true']");
      if (asm) gsap.set(asm, { rotation: dir === 1 ? -5.6 : 5.6, force3D: true });
    }

    if (incomingPeekEl && dir === 1 && hadRightPeek) {
      placeOnCurve(incomingPeekEl, 1.32);
      gsap.set(incomingPeekEl, { opacity: 0 });
    }

    const SLIDE_DUR = 0.52;

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingSlideRef.current = false;
        onTransitionComplete();
      },
    });
    activeTlRef.current = tl;

    // 1. Single exiting card leads off along the curved wire
    if (exitingEl) {
      const startT = restTs[transition.exiting.fromSlot] ?? 0.5;
      const proxy = { t: startT };
      const asm = exitingEl.querySelector<HTMLElement>("[data-hanging-assembly='true']");

      tl.to(
        proxy,
        {
          t: exitTargetT,
          duration: SLIDE_DUR,
          ease: "power3.out",
          onUpdate: () => placeOnCurve(exitingEl, proxy.t),
        },
        0
      );

      if (asm) {
        gsap.to(asm, {
          rotation: dir === 1 ? 6.2 : -4.8,
          duration: 0.24,
          ease: "power2.out",
          overwrite: "auto",
          force3D: true,
        });
        if (dir === -1 && hadRightPeek) {
          gsap.to(asm, {
            rotation: 0,
            duration: 0.9,
            delay: 0.22,
            ease: "elastic.out(1.02, 0.42)",
            overwrite: "auto",
            force3D: true,
          });
        }
      }

      tl.to(
        exitingEl,
        {
          opacity: dir === -1 && hadRightPeek ? PEEK_OPACITY : 0,
          duration: 0.24,
          ease: "power1.inOut",
        },
        0.24
      );
    }

    // 2. Remaining card follows cleanly along the curved wire to the adjacent slot
    if (shiftingEl && transition.shifting) {
      const startT = restTs[transition.shifting.fromSlot] ?? 0.5;
      const endT = restTs[transition.shifting.toSlot] ?? 0.5;
      const proxy = { t: startT };
      const asm = shiftingEl.querySelector<HTMLElement>("[data-hanging-assembly='true']");

      tl.to(
        proxy,
        {
          t: endT,
          duration: SLIDE_DUR,
          ease: "power3.out",
          onUpdate: () => placeOnCurve(shiftingEl, proxy.t),
        },
        0.025
      );

      if (asm) {
        gsap.to(asm, {
          rotation: dir === 1 ? 4.4 : -4.4,
          duration: 0.18,
          delay: 0.03,
          ease: "power2.out",
          overwrite: "auto",
          force3D: true,
        });
        // Independent elastic settle so it continues smoothly without blocking rapid clicks
        tl.call(
          () => {
            gsap.to(asm, {
              rotation: 0,
              duration: 1.45,
              ease: "elastic.out(1.02, 0.38)",
              overwrite: "auto",
              force3D: true,
            });
          },
          [],
          0.24
        );
      }
    }

    // 3. Single entering card glides in cleanly behind the shifting card
    if (enteringEl) {
      const endT = restTs[transition.entering.toSlot] ?? 0.5;
      const proxy = { t: enterStartT };
      const asm = enteringEl.querySelector<HTMLElement>("[data-hanging-assembly='true']");

      tl.to(
        proxy,
        {
          t: endT,
          duration: SLIDE_DUR,
          ease: "power3.out",
          onUpdate: () => placeOnCurve(enteringEl, proxy.t),
        },
        0.05
      );

      tl.to(
        enteringEl,
        {
          opacity: 1,
          duration: 0.24,
          ease: "power2.out",
        },
        0.08
      );

      if (asm) {
        tl.call(
          () => {
            gsap.to(asm, {
              rotation: 0,
              duration: 1.5,
              ease: "elastic.out(1.03, 0.38)",
              overwrite: "auto",
              force3D: true,
            });
          },
          [],
          0.26
        );
      }
    }

    // 4. Next right-edge peek card glides into place simultaneously (zero post-slide delay!)
    if (incomingPeekEl && dir === 1 && hadRightPeek) {
      const proxy = { t: 1.32 };
      tl.to(
        proxy,
        {
          t: PEEK_T,
          duration: SLIDE_DUR,
          ease: "power3.out",
          onUpdate: () => placeOnCurve(incomingPeekEl, proxy.t),
        },
        0.06
      );
      tl.to(
        incomingPeekEl,
        {
          opacity: PEEK_OPACITY,
          duration: 0.26,
          ease: "power2.out",
        },
        0.12
      );
    }

    return () => {
      tl.kill();
      isAnimatingSlideRef.current = false;
    };
  }, [transition, stageWidth, canStep, onTransitionComplete]);

  // Repeated bidirectional ScrollTrigger swing + live scroll-velocity inertia
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl || isAdmin) return;

    const mm = gsap.matchMedia();
    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const getActiveAssemblies = () =>
        Array.from(
          stageEl.querySelectorAll<HTMLElement>(
            "[data-slide-role='active'] [data-hanging-assembly='true']"
          )
        );

      const triggerElasticSwing = (initialAngle: number) => {
        if (isAnimatingSlideRef.current) return;
        const assemblies = getActiveAssemblies();
        if (assemblies.length === 0) return;
        if (settleTimer) {
          clearTimeout(settleTimer);
          settleTimer = null;
        }
        gsap.fromTo(
          assemblies,
          { rotation: initialAngle },
          {
            rotation: 0,
            duration: 2.2,
            ease: "elastic.out(1.04, 0.34)",
            stagger: 0.09,
            overwrite: "auto",
            force3D: true,
          }
        );
      };

      const st = ScrollTrigger.create({
        trigger: stageEl,
        start: "top 92%",
        end: "bottom 8%",
        onEnter: () => triggerElasticSwing(-5.6),
        onEnterBack: () => triggerElasticSwing(5.6),
        onUpdate: (self) => {
          if (isAnimatingSlideRef.current) return;
          const vel = self.getVelocity();
          if (Math.abs(vel) < 160) return;
          const assemblies = getActiveAssemblies();
          if (assemblies.length === 0) return;
          const targetTilt = gsap.utils.clamp(-6.5, 6.5, -vel / 380);
          gsap.to(assemblies, {
            rotation: targetTilt,
            duration: 0.28,
            ease: "power2.out",
            stagger: 0.04,
            overwrite: "auto",
            force3D: true,
          });
          if (settleTimer) clearTimeout(settleTimer);
          settleTimer = setTimeout(() => {
            if (isAnimatingSlideRef.current) return;
            gsap.to(getActiveAssemblies(), {
              rotation: 0,
              duration: 1.95,
              ease: "elastic.out(1.02, 0.32)",
              stagger: 0.07,
              overwrite: "auto",
              force3D: true,
            });
          }, 110);
        },
        onLeave: () => {
          if (settleTimer) {
            clearTimeout(settleTimer);
            settleTimer = null;
          }
          if (!isAnimatingSlideRef.current) {
            gsap.set(getActiveAssemblies(), { rotation: 0 });
          }
        },
        onLeaveBack: () => {
          if (settleTimer) {
            clearTimeout(settleTimer);
            settleTimer = null;
          }
          if (!isAnimatingSlideRef.current) {
            gsap.set(getActiveAssemblies(), { rotation: 0 });
          }
        },
      });

      return () => {
        if (settleTimer) clearTimeout(settleTimer);
        st.kill();
      };
    });

    return () => {
      if (settleTimer) clearTimeout(settleTimer);
      mm.revert();
    };
  }, [isAdmin]);

  // Pointer / touch swipe handlers (ignored on buttons/links/inputs)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!canStep) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, textarea")) return;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    setIsDragging(true);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false);
    if (!pointerStartRef.current || !canStep) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) {
        onSwipeNext();
      } else {
        onSwipePrev();
      }
    }
  };

  const handlePointerCancel = () => {
    pointerStartRef.current = null;
    setIsDragging(false);
  };

  const renderSlotCount = transition ? (transition.shifting ? 2 : 1) : items.length;
  const { safeW: renderSafeW, cardWidth: renderCardWidth, isTwoUp: renderIsTwoUp } =
    getLayoutMetrics(stageWidth, renderSlotCount);
  const showRightPeek =
    !transition && Boolean(peekEntry) && renderIsTwoUp && renderSafeW >= 920 && canStep;

  const cardBaseStyle: React.CSSProperties = {
    width: `${renderCardWidth}px`,
    ...(equalCardHeight ? { "--equal-card-h": `${equalCardHeight}px` } : {}),
  } as React.CSSProperties;

  return (
    <div
      ref={stageRef}
      className={`${styles.clotheslineStage} ${
        canStep ? styles.clotheslineStageInteractive : ""
      } ${isDragging ? styles.clotheslineStageDragging : ""}`}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onPointerLeave={handlePointerCancel}
    >
      {/* Bare minimal edge chevrons (Option 1 + Option 3 blend) */}
      {canStep && (
        <>
          <button
            type="button"
            className={`${styles.sideNavBtn} ${styles.sideNavPrev}`}
            onClick={onSwipePrev}
            aria-label="Previous certification"
            title="Previous certification"
          >
            <ChevronLeft size={26} strokeWidth={1.65} />
          </button>
          <button
            type="button"
            className={`${styles.sideNavBtn} ${styles.sideNavNext}`}
            onClick={onSwipeNext}
            aria-label="Next certification"
            title="Next certification"
          >
            <ChevronRight size={26} strokeWidth={1.65} />
          </button>
        </>
      )}
      {/* Persistent shared gently curved horizontal clothesline */}
      <svg
        className={styles.clotheslineSvg}
        viewBox="0 0 1200 46"
        preserveAspectRatio="none"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M 0 6 Q 600 46 1200 6"
          stroke="var(--clothesline-shadow)"
          strokeWidth="3.2"
          vectorEffect="non-scaling-stroke"
          transform="translate(0, 2)"
        />
        <path
          d="M 0 6 Q 600 46 1200 6"
          stroke="var(--clothesline-stroke)"
          strokeWidth="2.1"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M 0 6 Q 600 46 1200 6"
          stroke="var(--clothesline-highlight)"
          strokeWidth="0.75"
          strokeDasharray="6 5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Clipped sliding track with soft horizontal edge fade */}
      <div
        ref={trackRef}
        className={`${styles.slideTrack} ${
          layoutVersion > 0 || transition ? styles.slideTrackAnimated : ""
        }`}
        style={{ minHeight: `${stageHeight}px` }}
      >
        {transition ? (
          <>
            {/* Single exiting card (reuses live card key so open image never remounts/reloads) */}
            <div
              key={`card-${transition.exiting.entry.key}`}
              data-slide-role="outgoing"
              data-step-part="exiting"
              className={styles.slidingCardWrap}
              style={{ pointerEvents: "none", zIndex: 3, ...cardBaseStyle }}
            >
              <div
                data-hanging-assembly="true"
                className={styles.hangingCardAssembly}
              >
                <ConnectingLoopSvg
                  idSuffix={`${uidPrefix}-exit-${transition.nonce}`}
                />
                <div className={styles.tagShadowWrap}>
                  <div className={styles.tagOuterFrame}>
                    {transition.exiting.entry.node}
                  </div>
                </div>
              </div>
            </div>

            {/* Remaining card shifting smoothly along the curved wire */}
            {transition.shifting && (
              <div
                key={`card-${transition.shifting.entry.key}`}
                data-slide-role="active"
                data-step-part="shifting"
                className={styles.slidingCardWrap}
                style={{ zIndex: 4, ...cardBaseStyle }}
              >
                <div
                  data-hanging-assembly="true"
                  className={styles.hangingCardAssembly}
                >
                  <ConnectingLoopSvg
                    idSuffix={`${uidPrefix}-shift-${transition.shifting.entry.key}`}
                  />
                  <div className={styles.tagShadowWrap}>
                    <div className={styles.tagOuterFrame}>
                      {transition.shifting.entry.node}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Single entering card */}
            <div
              key={`card-${transition.entering.entry.key}`}
              data-slide-role="active"
              data-step-part="entering"
              className={styles.slidingCardWrap}
              style={{ zIndex: 5, ...cardBaseStyle }}
            >
              <div
                data-hanging-assembly="true"
                className={styles.hangingCardAssembly}
              >
                <ConnectingLoopSvg
                  idSuffix={`${uidPrefix}-enter-${transition.entering.entry.key}`}
                />
                <div className={styles.tagShadowWrap}>
                  <div className={styles.tagOuterFrame}>
                    {transition.entering.entry.node}
                  </div>
                </div>
              </div>
            </div>

            {/* Incoming right-edge peek card gliding in simultaneously on Next */}
            {transition.direction === 1 &&
              transition.incomingPeek &&
              renderIsTwoUp &&
              renderSafeW >= 920 &&
              canStep && (
                <div
                  key={`peek-${transition.incomingPeek.key}`}
                  data-slide-role="peek"
                  data-step-part="incoming-peek"
                  aria-hidden="true"
                  className={styles.slidingCardWrap}
                  style={{
                    zIndex: 2,
                    pointerEvents: "none",
                    opacity: 0,
                    ...cardBaseStyle,
                  }}
                >
                  <div className={styles.hangingCardAssembly}>
                    <ConnectingLoopSvg
                      idSuffix={`${uidPrefix}-peek-${transition.incomingPeek.key}`}
                    />
                    <div className={styles.tagShadowWrap}>
                      <div className={styles.tagOuterFrame}>
                        {transition.incomingPeek.node}
                      </div>
                    </div>
                  </div>
                </div>
              )}
          </>
        ) : (
          <>
            {items.map((entry, idx) => (
              <div
                key={`card-${entry.key}`}
                data-slide-role="active"
                className={styles.slidingCardWrap}
                style={{ zIndex: 4, ...cardBaseStyle }}
              >
                <div
                  data-hanging-assembly="true"
                  className={styles.hangingCardAssembly}
                >
                  <ConnectingLoopSvg idSuffix={`${uidPrefix}-rest-${entry.key}-${idx}`} />
                  <div className={styles.tagShadowWrap}>
                    <div className={styles.tagOuterFrame}>{entry.node}</div>
                  </div>
                </div>
              </div>
            ))}
            {showRightPeek && peekEntry && (
              <div
                key={`peek-${peekEntry.key}`}
                data-slide-role="peek"
                aria-hidden="true"
                className={styles.slidingCardWrap}
                style={{
                  zIndex: 2,
                  pointerEvents: "none",
                  opacity: 0,
                  ...cardBaseStyle,
                }}
              >
                <div className={styles.hangingCardAssembly}>
                  <ConnectingLoopSvg idSuffix={`${uidPrefix}-peek-${peekEntry.key}`} />
                  <div className={styles.tagShadowWrap}>
                    <div className={styles.tagOuterFrame}>{peekEntry.node}</div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

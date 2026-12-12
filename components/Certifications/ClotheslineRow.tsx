"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import styles from "./Certifications.module.css";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ClotheslineRowProps {
  rowIndex: number;
  columnsPerRow: number;
  pageKey: string;
  isAdmin?: boolean;
  uidPrefix: string;
  children: React.ReactNode[];
}

/**
 * Computes the exact Y offset (in px) on the shared quadratic Bezier clothesline
 * M 0 6 Q 600 46 1200 6 (height = 46px) for a column index in a 1 or 2-col row.
 * B_y(t) = 6 + 40 * 2 * t * (1 - t)
 */
function getCurveOffsetPx(colIndex: number, columnsPerRow: number): number {
  const t = (colIndex + 0.5) / columnsPerRow;
  const yOnCurve = 6 + 80 * t * (1 - t);
  const minT = 0.5 / columnsPerRow;
  const minY = 6 + 80 * minT * (1 - minT);
  return Math.round((yOnCurve - minY) * 10) / 10;
}

function getAbsoluteCurveY(colIndex: number, columnsPerRow: number): number {
  const t = (colIndex + 0.5) / columnsPerRow;
  return Math.round((6 + 80 * t * (1 - t)) * 10) / 10;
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

      {/* Subtle shadow behind circular metallic eyelet */}
      <circle cx="28.7" cy="49.2" r="7.4" fill="rgba(0, 0, 0, 0.4)" />

      {/* Circular metallic eyelet near top center of the card (y = 34 is card top edge) */}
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

      {/* Soft cord loop shadow */}
      <path
        d="M 26.6 47.4 C 24.4 36.0, 24.2 19.5, 27.6 5.2 C 30.8 18.8, 31.4 35.4, 29.3 47.4"
        stroke="var(--card-string-shadow)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(1.2, 1.4)"
      />

      {/* Short looped connecting cord from clothesline knot (y = 6) into eyelet (y = 47) */}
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

      {/* Small hitch knot wrapped around the shared horizontal clothesline at y = 6 */}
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

      {/* Tiny knot loop where the cord enters the card top edge (y = 34) */}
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

export default function ClotheslineRow({
  rowIndex,
  columnsPerRow,
  pageKey,
  isAdmin = false,
  uidPrefix,
  children,
}: ClotheslineRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rowEl = rowRef.current;
    if (!rowEl) return;

    const mm = gsap.matchMedia();
    let settleTimer: ReturnType<typeof setTimeout> | null = null;

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const assemblies = Array.from(
        rowEl.querySelectorAll<HTMLElement>("[data-hanging-assembly='true']")
      );
      const slots = Array.from(
        rowEl.querySelectorAll<HTMLElement>("[data-hanging-slot='true']")
      );
      if (assemblies.length === 0) return;

      const triggerElasticSwing = (initialAngle: number) => {
        if (settleTimer) {
          clearTimeout(settleTimer);
          settleTimer = null;
        }
        gsap.fromTo(
          assemblies,
          { rotation: initialAngle },
          {
            rotation: 0,
            duration: 2.25,
            ease: "elastic.out(1.04, 0.34)",
            stagger: 0.09,
            overwrite: "auto",
            force3D: true,
          }
        );
      };

      // Smooth fade + gentle elastic hang-in whenever the page switches while visible
      const rect = rowEl.getBoundingClientRect();
      const currentlyVisible = rect.top < window.innerHeight && rect.bottom > 0;
      if (currentlyVisible || isAdmin) {
        gsap.fromTo(
          slots,
          { opacity: 0, y: 10 },
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            stagger: 0.07,
            overwrite: "auto",
          }
        );
        if (!isAdmin) {
          triggerElasticSwing(-5.2);
        }
      }

      const st = ScrollTrigger.create({
        trigger: rowEl,
        start: "top 92%",
        end: "bottom 8%",
        onEnter: () => {
          gsap.to(slots, {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: "power2.out",
            stagger: 0.07,
            overwrite: "auto",
          });
          triggerElasticSwing(-5.6);
        },
        onEnterBack: () => {
          triggerElasticSwing(5.6);
        },
        onUpdate: (self) => {
          const vel = self.getVelocity();
          if (Math.abs(vel) < 160) return;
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
            gsap.to(assemblies, {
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
          gsap.set(assemblies, { rotation: 0 });
        },
        onLeaveBack: () => {
          if (settleTimer) {
            clearTimeout(settleTimer);
            settleTimer = null;
          }
          gsap.set(assemblies, { rotation: 0 });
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
  }, [pageKey, isAdmin, children.length]);

  const isSingleCentered = children.length === 1;
  const effectiveCols = isSingleCentered ? 1 : columnsPerRow;
  const baseLineY = getAbsoluteCurveY(0, effectiveCols);

  return (
    <div ref={rowRef} className={styles.clotheslineRow}>
      {/* Shared slightly curved horizontal clothesline */}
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

      {/* Row cards suspended directly from the shared curve */}
      <div
        className={`${styles.rowGrid} ${isSingleCentered ? styles.rowGridSingle : ""}`}
        style={{
          gridTemplateColumns: isSingleCentered
            ? "minmax(0, 376px)"
            : `repeat(${effectiveCols}, minmax(0, 1fr))`,
          paddingTop: `${Math.round(baseLineY + 28)}px`,
        }}
      >
        {children.map((cardContent, colIdx) => {
          const curveDropPx = getCurveOffsetPx(colIdx, effectiveCols);

          return (
            <div
              key={`${uidPrefix}-r${rowIndex}-c${colIdx}`}
              data-hanging-slot="true"
              className={styles.hangingSlot}
              style={{ marginTop: `${curveDropPx}px` }}
            >
              <div
                data-hanging-assembly="true"
                className={styles.hangingCardAssembly}
              >
                <ConnectingLoopSvg idSuffix={`${uidPrefix}-${rowIndex}-${colIdx}`} />
                <div className={styles.tagShadowWrap}>
                  <div className={styles.tagOuterFrame}>{cardContent}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useId } from "react";
import styles from "./HangingPaperTag.module.css";

interface HangingPaperTagProps {
  /** Triggers the single damped scroll-in swing animation when true */
  animate: boolean;
  /** Optional stagger delay in ms for multiple cards */
  delayMs?: number;
}

/**
 * Physical hanging paper tag recreation:
 * - Straight-edged rectangular paper tag (CSS with matte depth & offset shadow)
 * - Circular metallic eyelet near top center
 * - Short, naturally curved dual strings with hitch knot at the top edge
 * - Strings, eyelet, and paper rotate together from the top attachment origin
 */
export default function HangingPaperTag({
  animate,
  delayMs = 0,
}: HangingPaperTagProps) {
  const uid = useId().replace(/:/g, "");
  const eyeletGradId = `eyelet-metal-${uid}`;
  const eyeletInnerGradId = `eyelet-inner-${uid}`;

  return (
    <div className={styles.tagAnchor} aria-hidden="true">
      <div
        className={`${styles.tagAssembly} ${animate ? styles.tagSwinging : ""}`}
        style={animate && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      >
        {/* Rectangular matte paper body */}
        <div className={styles.paperBody} />

        {/* Short curved dual strings, hitch knot, and circular metallic eyelet */}
        <svg
          className={styles.stringOverlay}
          viewBox="0 0 36 42"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={eyeletGradId} x1="14" y1="25" x2="22" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f0f0f4" />
              <stop offset="32%" stopColor="#a6a8b2" />
              <stop offset="68%" stopColor="#4c4e56" />
              <stop offset="100%" stopColor="#c8cad2" />
            </linearGradient>
            <linearGradient id={eyeletInnerGradId} x1="21" y1="33" x2="15" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#d4d6de" />
              <stop offset="50%" stopColor="#3c3e45" />
              <stop offset="100%" stopColor="#1b1c20" />
            </linearGradient>
          </defs>

          {/* Subtle eyelet drop shadow onto paper */}
          <circle cx="18.45" cy="30.25" r="4.15" fill="rgba(0, 0, 0, 0.36)" />

          {/* Metallic eyelet outer ring */}
          <circle
            cx="18"
            cy="29.5"
            r="3.95"
            fill={`url(#${eyeletGradId})`}
            stroke="rgba(255, 255, 255, 0.25)"
            strokeWidth="0.35"
          />

          {/* Metallic eyelet inner bevel */}
          <circle
            cx="18"
            cy="29.5"
            r="2.65"
            fill={`url(#${eyeletInnerGradId})`}
          />

          {/* Punched center hole */}
          <circle cx="18" cy="29.5" r="1.9" fill="var(--tag-hole-bg)" />

          {/* Crisp metallic specular highlight on upper-left rim */}
          <path
            d="M 15.1 28.0 A 3.3 3.3 0 0 1 19.2 26.3"
            stroke="rgba(255, 255, 255, 0.72)"
            strokeWidth="0.55"
            strokeLinecap="round"
          />

          {/* Soft string shadows */}
          <path
            d="M 17.5 29.3 C 16.3 26.5, 16.0 24.0, 16.8 21.5 C 17.9 17.2, 21.3 11.2, 20.9 1.6"
            stroke="var(--tag-string-shadow)"
            strokeWidth="1.7"
            strokeLinecap="round"
            transform="translate(0.9, 1.1)"
          />
          <path
            d="M 18.8 29.3 C 18.2 26.4, 18.1 24.0, 18.8 21.5 C 20.2 17.4, 24.8 13.6, 26.5 6.4"
            stroke="var(--tag-string-shadow)"
            strokeWidth="1.65"
            strokeLinecap="round"
            transform="translate(0.9, 1.1)"
          />

          {/* Left taller curved string */}
          <path
            d="M 17.2 29.1 C 16.1 26.4, 15.8 23.9, 16.6 21.4 C 17.7 17.1, 21.1 11.1, 20.7 1.4"
            stroke="var(--tag-string-base)"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <path
            d="M 17.2 29.1 C 16.1 26.4, 15.8 23.9, 16.6 21.4 C 17.7 17.1, 21.1 11.1, 20.7 1.4"
            stroke="var(--tag-string-highlight)"
            strokeWidth="0.65"
            strokeDasharray="1.15 1.35"
            strokeLinecap="round"
          />

          {/* Right shorter curved string */}
          <path
            d="M 18.6 29.1 C 18.1 26.3, 18.0 23.9, 18.6 21.4 C 20.0 17.3, 24.6 13.5, 26.3 6.2"
            stroke="var(--tag-string-base)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 18.6 29.1 C 18.1 26.3, 18.0 23.9, 18.6 21.4 C 20.0 17.3, 24.6 13.5, 26.3 6.2"
            stroke="var(--tag-string-highlight)"
            strokeWidth="0.65"
            strokeDasharray="1.15 1.35"
            strokeLinecap="round"
          />

          {/* Horizontal hitch knot loop at top edge of paper (y = 22) */}
          <path
            d="M 14.5 22.1 Q 17.5 20.8 20.5 22.3"
            stroke="var(--tag-string-shadow)"
            strokeWidth="1.7"
            strokeLinecap="round"
            transform="translate(0.3, 0.7)"
          />
          <path
            d="M 14.5 21.9 Q 17.5 20.6 20.5 22.1"
            stroke="var(--tag-string-base)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 14.9 21.8 Q 17.5 20.7 20.1 22.0"
            stroke="var(--tag-string-highlight)"
            strokeWidth="0.6"
            strokeDasharray="1.0 1.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

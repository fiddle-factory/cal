"use client";

import classNames from "classnames";
import React, { useState } from "react";

type SnowflakeProps = {
  className?: string;
  style?: React.CSSProperties;
};

/** Six-armed line snowflake that inherits `currentColor`. */
export const Snowflake = ({ className, style }: SnowflakeProps) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={className}
    style={style}>
    <path d="M12 2v20" />
    <path d="M3.34 7l17.32 10" />
    <path d="M3.34 17l17.32-10" />
    <path d="M9.5 3.5L12 6l2.5-2.5" />
    <path d="M9.5 20.5L12 18l2.5 2.5" />
    <path d="M3.6 9.9l3.4-.9-.9-3.4" />
    <path d="M17.9 18.4l-.9-3.4 3.4-.9" />
    <path d="M3.6 14.1l3.4.9-.9 3.4" />
    <path d="M17.9 5.6l-.9 3.4 3.4.9" />
  </svg>
);

// Deterministic pseudo-random values so flakes are stable between renders.
const seeded = (index: number, salt: number) => {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const MAX_FLAKES = 80;

/**
 * Gentle falling-snow layer for the winter booking confirmation. Purely decorative:
 * it ignores pointer events and stops animating for users who prefer reduced motion.
 */
export const WinterSnowfall = ({ className }: { className?: string }) => {
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [snowCount, setSnowCount] = useState(36);
  const [snowFallSeconds, setSnowFallSeconds] = useState(14);
  const [snowOpacity, setSnowOpacity] = useState(0.8);
  const [snowSize, setSnowSize] = useState(14);
  const [snowColor, setSnowColor] = useState("#7dd3fc");

  // geneditor-listener-start
  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="WinterSnowfall-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.snowEnabled === "boolean") setSnowEnabled(p.snowEnabled);
      if (typeof p.snowCount === "number") setSnowCount(p.snowCount);
      if (typeof p.snowFallSeconds === "number") setSnowFallSeconds(p.snowFallSeconds);
      if (typeof p.snowOpacity === "number") setSnowOpacity(p.snowOpacity);
      if (typeof p.snowSize === "number") setSnowSize(p.snowSize);
      if (typeof p.snowColor === "string") setSnowColor(p.snowColor);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const count = Math.max(0, Math.min(MAX_FLAKES, Math.round(snowCount)));

  return (
    <div
      data-config-id="WinterSnowfall-controls"
      aria-hidden="true"
      className={classNames("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{ color: snowColor, opacity: snowOpacity }}>
      <style>{`
        @keyframes cal-winter-snowfall {
          0% { transform: translate3d(0, -10vh, 0) rotate(0deg); }
          50% { transform: translate3d(var(--cal-snow-drift), 50vh, 0) rotate(180deg); }
          100% { transform: translate3d(0, 110vh, 0) rotate(360deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .cal-winter-flake { animation: none !important; }
        }
      `}</style>
      {snowEnabled &&
        Array.from({ length: count }, (_, i) => {
          const scale = 0.45 + seeded(i, 1) * 0.75;
          const size = snowSize * scale;
          const duration = snowFallSeconds * (0.7 + seeded(i, 2) * 0.6);
          return (
            <Snowflake
              key={i}
              className="cal-winter-flake absolute top-0"
              style={
                {
                  left: `${seeded(i, 3) * 100}%`,
                  width: size,
                  height: size,
                  opacity: 0.4 + seeded(i, 4) * 0.6,
                  "--cal-snow-drift": `${(seeded(i, 5) - 0.5) * 80}px`,
                  animation: `cal-winter-snowfall ${duration}s linear ${-seeded(i, 6) * duration}s infinite`,
                } as React.CSSProperties
              }
            />
          );
        })}
    </div>
  );
};

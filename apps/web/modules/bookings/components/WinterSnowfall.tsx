"use client";

import classNames from "classnames";
import React, { useMemo, useState } from "react";

type SnowflakeIconProps = {
  className?: string;
  style?: React.CSSProperties;
};

/** Six-armed snowflake used as a decorative winter accent. */
export const SnowflakeIcon = ({ className, style }: SnowflakeIconProps) => (
  <svg
    className={className}
    style={style}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.75}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false">
    <path d="M12 2v20M3.34 7l17.32 10M3.34 17 20.66 7" />
    <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2" />
    <path d="m3.6 10 3.1-.6-1-3M20.4 14l-3.1.6 1 3" />
    <path d="m3.6 14 3.1.6-1 3M20.4 10l-3.1-.6 1-3" />
  </svg>
);

// Deterministic pseudo-random so server and client renders match.
const seeded = (i: number, salt: number) => {
  const x = Math.sin(i * 9301 + salt * 49297) * 233280;
  return x - Math.floor(x);
};

/**
 * Gentle falling snow that sits behind its siblings.
 * Place inside a `relative` container; it fills it and ignores pointer events.
 */
export const WinterSnowfall = ({ className }: { className?: string }) => {
  const [snowColor, setSnowColor] = useState("#ffffff");
  const [flakeCount, setFlakeCount] = useState(60);
  const [fallDuration, setFallDuration] = useState(14);
  const [flakeSize, setFlakeSize] = useState(6);
  const [snowOpacity, setSnowOpacity] = useState(0.9);
  const [drift, setDrift] = useState(40);
  const [showSnow, setShowSnow] = useState(true);

  // geneditor-listener-start
  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="WinterSnowfall-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.snowColor === "string") setSnowColor(p.snowColor);
      if (typeof p.flakeCount === "number") setFlakeCount(p.flakeCount);
      if (typeof p.fallDuration === "number") setFallDuration(p.fallDuration);
      if (typeof p.flakeSize === "number") setFlakeSize(p.flakeSize);
      if (typeof p.snowOpacity === "number") setSnowOpacity(p.snowOpacity);
      if (typeof p.drift === "number") setDrift(p.drift);
      if (typeof p.showSnow === "boolean") setShowSnow(p.showSnow);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const flakes = useMemo(
    () =>
      Array.from({ length: Math.max(0, Math.round(flakeCount)) }, (_, i) => ({
        left: seeded(i, 1) * 100,
        scale: 0.4 + seeded(i, 2) * 0.9,
        delay: -seeded(i, 3) * 20,
        speed: 0.7 + seeded(i, 4) * 0.7,
        sway: seeded(i, 5) > 0.5 ? 1 : -1,
        alpha: 0.5 + seeded(i, 6) * 0.5,
      })),
    [flakeCount]
  );

  return (
    <div
      data-config-id="WinterSnowfall-controls"
      aria-hidden="true"
      className={classNames("pointer-events-none absolute inset-0 overflow-hidden", className)}
      style={{ ["--snow-drift" as string]: `${drift}px` }}>
      <style>{`
        @keyframes cal-winter-snowfall {
          0% { transform: translate3d(0, -10vh, 0); }
          50% { transform: translate3d(calc(var(--snow-drift) * var(--flake-sway)), 50vh, 0); }
          100% { transform: translate3d(0, 110vh, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .cal-winter-flake { animation: none !important; display: none; }
        }
      `}</style>
      {showSnow &&
        flakes.map((flake, i) => {
          const size = flakeSize * flake.scale;
          return (
            <span
              key={i}
              className="cal-winter-flake absolute top-0 block rounded-full"
              style={{
                left: `${flake.left}%`,
                width: size,
                height: size,
                backgroundColor: snowColor,
                opacity: snowOpacity * flake.alpha,
                boxShadow: `0 0 ${size}px ${snowColor}`,
                ["--flake-sway" as string]: flake.sway,
                animation: `cal-winter-snowfall ${fallDuration * flake.speed}s linear ${flake.delay}s infinite`,
              }}
            />
          );
        })}
    </div>
  );
};

export default WinterSnowfall;

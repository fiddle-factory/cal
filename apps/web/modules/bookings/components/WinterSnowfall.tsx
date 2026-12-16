"use client";

import React from "react";

type SnowflakeProps = {
  className?: string;
  style?: React.CSSProperties;
};

/** Six-armed decorative snowflake, drawn with currentColor. */
export function Snowflake({ className, style }: SnowflakeProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}>
      <path d="M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10" />
      <path d="M9.5 3.5 12 5l2.5-1.5M9.5 20.5 12 19l2.5 1.5" />
      <path d="M4 10.2l2.6-.3-1.1-2.4M20 13.8l-2.6.3 1.1 2.4" />
      <path d="M4 13.8l2.6.3-1.1 2.4M20 10.2l-2.6-.3 1.1-2.4" />
    </svg>
  );
}

/** A thin row of snowflakes used as a frosty garland at the top of the card. */
export function SnowflakeGarland() {
  const sizes = [10, 14, 8, 18, 8, 14, 10];
  return (
    <div aria-hidden="true" className="-mt-1 mb-4 flex items-center justify-center gap-3 text-sky-300 dark:text-sky-700">
      {sizes.map((size, i) => (
        <Snowflake key={i} style={{ width: size, height: size }} />
      ))}
    </div>
  );
}

// Deterministic pseudo-random so the layout is stable between renders.
const seeded = (n: number) => {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

/** Light, non-interactive falling snow behind the page content. */
export function WinterSnowfall() {
  const [showSnow, setShowSnow] = React.useState(true);
  const [snowColor, setSnowColor] = React.useState("#bae6fd");
  const [snowCount, setSnowCount] = React.useState(28);
  const [fallDuration, setFallDuration] = React.useState(14);
  const [snowOpacity, setSnowOpacity] = React.useState(0.8);

  // geneditor-listener-start
  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="WinterSnowfall-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.showSnow === "boolean") setShowSnow(p.showSnow);
      if (typeof p.snowColor === "string") setSnowColor(p.snowColor);
      if (typeof p.snowCount === "number") setSnowCount(p.snowCount);
      if (typeof p.fallDuration === "number") setFallDuration(p.fallDuration);
      if (typeof p.snowOpacity === "number") setSnowOpacity(p.snowOpacity);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const flakes = Array.from({ length: Math.max(0, Math.round(snowCount)) }, (_, i) => {
    const r1 = seeded(i + 1);
    const r2 = seeded(i + 101);
    const r3 = seeded(i + 211);
    return {
      left: `${(r1 * 100).toFixed(2)}%`,
      size: 8 + Math.round(r2 * 14),
      duration: fallDuration * (0.7 + r3 * 0.6),
      delay: -fallDuration * r1 * 1.3,
      drift: (r2 - 0.5) * 80,
    };
  });

  return (
    <div
      data-config-id="WinterSnowfall-controls"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ color: snowColor, opacity: snowOpacity }}>
      <style>{`
        @keyframes cal-winter-snowfall {
          0% { transform: translate3d(0, -10vh, 0) rotate(0deg); }
          100% { transform: translate3d(var(--cal-snow-drift, 0px), 110vh, 0) rotate(240deg); }
        }
        @media (prefers-reduced-motion: reduce) {
          .cal-winter-flake { display: none; }
        }
      `}</style>
      {showSnow &&
        flakes.map((flake, i) => (
          <span
            key={i}
            className="cal-winter-flake absolute top-0"
            style={
              {
                left: flake.left,
                width: flake.size,
                height: flake.size,
                animation: `cal-winter-snowfall ${flake.duration.toFixed(2)}s linear ${flake.delay.toFixed(2)}s infinite`,
                "--cal-snow-drift": `${flake.drift.toFixed(0)}px`,
              } as React.CSSProperties
            }>
            <Snowflake className="h-full w-full" />
          </span>
        ))}
    </div>
  );
}

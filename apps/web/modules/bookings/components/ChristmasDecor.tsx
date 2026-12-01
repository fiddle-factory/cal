"use client";

import { useEffect, useState } from "react";

const BULB_COLORS = ["#DC2626", "#F59E0B", "#15803D", "#FDE68A", "#B91C1C", "#16A34A", "#FBBF24"];
const BULB_COUNT = 14;
const SWAG_WIDTH = 100;
const WIRE_PATH = Array.from({ length: BULB_COUNT })
  .map((_, i) => `Q${i * SWAG_WIDTH + SWAG_WIDTH / 2},28 ${(i + 1) * SWAG_WIDTH},4`)
  .join(" ");

/** Festive string lights that hang along the top edge of a page, with a soft twinkle. */
export function ChristmasStringLights() {
  const [twinkleSpeed, setTwinkleSpeed] = useState(2.4);
  const [glowSize, setGlowSize] = useState(8);
  const [twinkle, setTwinkle] = useState(true);

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="ChristmasStringLights-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.twinkleSpeed === "number") setTwinkleSpeed(p.twinkleSpeed);
      if (typeof p.glowSize === "number") setGlowSize(p.glowSize);
      if (typeof p.twinkle === "boolean") setTwinkle(p.twinkle);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  return (
    <div
      data-config-id="ChristmasStringLights-controls"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-40 h-10 overflow-hidden">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox={`0 0 ${BULB_COUNT * SWAG_WIDTH} 40`}
        preserveAspectRatio="none">
        <path
          d={`M0,4 ${WIRE_PATH}`}
          fill="none"
          stroke="#14532D"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {Array.from({ length: BULB_COUNT }).map((_, i) => {
        const color = BULB_COLORS[i % BULB_COLORS.length];
        return (
          <span
            key={i}
            className="absolute flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${((i * SWAG_WIDTH + SWAG_WIDTH / 2) / (BULB_COUNT * SWAG_WIDTH)) * 100}%`, top: 13 }}>
            <span className="h-1 w-1.5 rounded-t-[2px] bg-green-900" />
            <span
              className={twinkle ? "animate-pulse" : undefined}
              style={{
                width: 8,
                height: 12,
                borderRadius: "50% 50% 50% 50% / 40% 40% 60% 60%",
                backgroundColor: color,
                boxShadow: `0 0 ${glowSize}px ${glowSize / 3}px ${color}99`,
                animationDuration: `${twinkleSpeed + (i % 3) * 0.5}s`,
                animationDelay: `${(i * 0.37) % twinkleSpeed}s`,
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

/** Ribbon and bow that make a card look like a wrapped gift. Render inside a `relative isolate` card. */
export function GiftRibbon() {
  return (
    <div aria-hidden="true" className="pointer-events-none">
      {/* Vertical ribbon, painted behind the card content */}
      <span className="absolute inset-y-0 left-1/2 -z-10 w-10 -translate-x-1/2 border-x-2 border-red-600/25 bg-red-600/[0.07] dark:bg-red-500/10" />
      {/* Horizontal ribbon across the top of the card */}
      <span className="absolute inset-x-0 top-0 h-3 bg-red-600 dark:bg-red-700">
        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-red-300/60" />
      </span>
      {/* Bow */}
      <svg className="absolute left-1/2 top-0 z-10 h-11 w-20 -translate-x-1/2" viewBox="0 0 80 44">
        <path d="M40 12 C28 -2 6 0 8 12 C10 22 30 20 40 12 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
        <path d="M40 12 C52 -2 74 0 72 12 C70 22 50 20 40 12 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
        <path d="M37 14 L28 40 L33 37 L36 42 L40 16 Z" fill="#B91C1C" />
        <path d="M43 14 L52 40 L47 37 L44 42 L40 16 Z" fill="#B91C1C" />
        <path d="M16 9 C22 6 30 8 36 11" fill="none" stroke="#FCA5A5" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M64 9 C58 6 50 8 44 11" fill="none" stroke="#FCA5A5" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="34" y="6" width="12" height="12" rx="4" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

import type { CSSProperties } from "react";
import React, { useMemo, useState } from "react";

/**
 * Seasonal "snowy winter night" palette. Overrides the Cal design tokens for the subtree so the
 * existing booking components pick up the midnight, icy-blue and silver colors.
 */
export const winterNightTokens = {
  "--cal-bg": "#0f1c38",
  "--cal-bg-muted": "#0f1c38",
  "--cal-bg-subtle": "#1a2b4f",
  "--cal-bg-emphasis": "#25395f",
  "--cal-bg-success": "#1d3d66",
  "--cal-border": "#3b5079",
  "--cal-border-subtle": "#2a3d63",
  "--cal-border-booker": "#3b5079",
  "--cal-text-emphasis": "#f2f7ff",
  "--cal-text": "#c8d6ec",
  "--cal-text-subtle": "#94a8c8",
  "--cal-text-muted": "#7d91b3",
} as CSSProperties;

const SNOW_KEYFRAMES = `
@keyframes winter-night-snowfall {
  0% { transform: translate3d(0, -10vh, 0); }
  50% { transform: translate3d(var(--drift), 50vh, 0); }
  100% { transform: translate3d(0, 110vh, 0); }
}
@keyframes winter-night-twinkle {
  0%, 100% { opacity: 0.35; transform: scale(0.85); }
  50% { opacity: 1; transform: scale(1.1); }
}
@media (prefers-reduced-motion: reduce) {
  [data-winter-snowflake], [data-winter-twinkle] { animation: none !important; }
}
`;

// Deterministic pseudo-random so flakes don't jump between renders.
const seeded = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function WinterNightBackdrop() {
  const [snowCount, setSnowCount] = useState(60);
  const [snowSpeed, setSnowSpeed] = useState(1);
  const [snowOpacity, setSnowOpacity] = useState(0.8);
  const [snowColor, setSnowColor] = useState("#e6f1ff");
  const [skyColor, setSkyColor] = useState("#0b1430");
  const [showSnow, setShowSnow] = useState(true);

  // geneditor-listener-start
  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="WinterNightBackdrop-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.snowCount === "number") setSnowCount(p.snowCount);
      if (typeof p.snowSpeed === "number") setSnowSpeed(p.snowSpeed);
      if (typeof p.snowOpacity === "number") setSnowOpacity(p.snowOpacity);
      if (typeof p.snowColor === "string") setSnowColor(p.snowColor);
      if (typeof p.skyColor === "string") setSkyColor(p.skyColor);
      if (typeof p.showSnow === "boolean") setShowSnow(p.showSnow);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const flakes = useMemo(
    () =>
      Array.from({ length: Math.max(0, Math.round(snowCount)) }, (_, i) => ({
        left: seeded(i, 1) * 100,
        size: 2 + seeded(i, 2) * 4,
        duration: 9 + seeded(i, 3) * 10,
        delay: -seeded(i, 4) * 19,
        drift: (seeded(i, 5) - 0.5) * 60,
        alpha: 0.4 + seeded(i, 6) * 0.6,
      })),
    [snowCount]
  );

  return (
    <div
      aria-hidden="true"
      data-config-id="WinterNightBackdrop-controls"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at 50% -10%, #1e3a6e 0%, transparent 60%), linear-gradient(180deg, ${skyColor} 0%, #0d1a3a 60%, #13254a 100%)`,
      }}>
      <style>{SNOW_KEYFRAMES}</style>
      {/* Soft snow drifts along the bottom edge */}
      <div
        className="absolute inset-x-0 bottom-0 h-24"
        style={{
          background:
            "radial-gradient(ellipse 60% 100% at 20% 100%, rgba(220,234,255,0.18), transparent 70%), radial-gradient(ellipse 70% 100% at 80% 100%, rgba(220,234,255,0.14), transparent 70%)",
        }}
      />
      {showSnow &&
        flakes.map((flake, i) => (
          <span
            key={i}
            data-winter-snowflake
            className="absolute top-0 rounded-full"
            style={
              {
                left: `${flake.left}%`,
                width: flake.size,
                height: flake.size,
                backgroundColor: snowColor,
                opacity: flake.alpha * snowOpacity,
                filter: flake.size > 4.5 ? "blur(1px)" : undefined,
                "--drift": `${flake.drift}px`,
                animation: `winter-night-snowfall ${flake.duration / Math.max(snowSpeed, 0.1)}s linear ${
                  flake.delay / Math.max(snowSpeed, 0.1)
                }s infinite`,
                willChange: "transform",
              } as CSSProperties
            }
          />
        ))}
    </div>
  );
}

/** Small twinkling star accent placed beside the success checkmark. */
export function WinterNightStar({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      aria-hidden="true"
      data-winter-twinkle
      viewBox="0 0 24 24"
      className={className}
      style={{ animation: "winter-night-twinkle 2.8s ease-in-out infinite", ...style }}>
      <path
        fill="currentColor"
        d="M12 0c.6 5.6 2.4 7.4 8 8-5.6.6-7.4 2.4-8 8-.6-5.6-2.4-7.4-8-8 5.6-.6 7.4-2.4 8-8z"
        transform="translate(0 4)"
      />
    </svg>
  );
}

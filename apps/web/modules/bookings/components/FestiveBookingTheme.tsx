import * as React from "react";
import type { CSSProperties } from "react";

export const FESTIVE_GOLD = "#e8c26a";

/**
 * Cozy festive-night palette expressed as overrides of the app's cal tokens, so every
 * existing token class (bg-default, text-emphasis, border-subtle, …) picks it up.
 */
export const festiveThemeStyle = {
  "--cal-bg": "hsla(156, 38%, 12%, 1)",
  "--cal-bg-muted": "hsla(156, 38%, 12%, 1)",
  "--cal-bg-subtle": "hsla(156, 32%, 18%, 1)",
  "--cal-bg-emphasis": "hsla(156, 28%, 24%, 1)",
  "--cal-bg-success": "hsla(43, 72%, 84%, 1)",
  "--cal-text-emphasis": "hsla(43, 78%, 72%, 1)",
  "--cal-text": "hsla(40, 35%, 90%, 1)",
  "--cal-text-subtle": "hsla(40, 18%, 72%, 1)",
  "--cal-text-muted": "hsla(40, 12%, 60%, 1)",
  "--cal-border": "hsla(43, 55%, 52%, 0.6)",
  "--cal-border-subtle": "hsla(43, 50%, 55%, 0.35)",
  "--cal-border-booker": "hsla(43, 65%, 60%, 0.7)",
  backgroundColor: "hsla(160, 45%, 6%, 1)",
  backgroundImage:
    "radial-gradient(ellipse at top, hsla(156, 45%, 16%, 0.9), transparent 60%), radial-gradient(circle at 20% 80%, hsla(43, 70%, 50%, 0.06), transparent 40%)",
  minHeight: "100vh",
} as CSSProperties;

const BULB_COLORS = ["#f6c453", "#e5484d", "#46c28e", "#f6c453", "#f2a65a", "#7cc7ff"];

export function FairyLights() {
  const [bulbCount, setBulbCount] = React.useState(14);
  const [twinkleSpeed, setTwinkleSpeed] = React.useState(2.4);
  const [glowSize, setGlowSize] = React.useState(8);
  const [minBrightness, setMinBrightness] = React.useState(0.35);
  const [wireColor, setWireColor] = React.useState("#2f4a3a");
  const [twinkle, setTwinkle] = React.useState(true);

  // geneditor-listener-start
  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="FairyLights-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.bulbCount === "number") setBulbCount(p.bulbCount);
      if (typeof p.twinkleSpeed === "number") setTwinkleSpeed(p.twinkleSpeed);
      if (typeof p.glowSize === "number") setGlowSize(p.glowSize);
      if (typeof p.minBrightness === "number") setMinBrightness(p.minBrightness);
      if (typeof p.wireColor === "string") setWireColor(p.wireColor);
      if (typeof p.twinkle === "boolean") setTwinkle(p.twinkle);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const count = Math.max(2, Math.round(bulbCount));
  const bulbs = Array.from({ length: count }, (_, i) => {
    const x = ((i + 0.5) / count) * 100;
    // wire sags between three anchor points
    const phase = ((i + 0.5) / count) * 2;
    const sag = Math.sin((phase % 1) * Math.PI) * 10;
    return { x, y: 6 + sag, color: BULB_COLORS[i % BULB_COLORS.length], delay: (i * 0.37) % twinkleSpeed };
  });

  return (
    <div
      data-config-id="FairyLights-controls"
      aria-hidden="true"
      className="pointer-events-none relative -mx-8 -mt-5 mb-4 h-10 sm:-mt-8"
      style={{ ["--fairy-min" as string]: String(minBrightness) } as CSSProperties}>
      <style>{`@keyframes fairy-twinkle{0%,100%{opacity:1}50%{opacity:var(--fairy-min)}}`}</style>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 40" preserveAspectRatio="none">
        <path
          d="M0 4 Q 25 18 50 4 Q 75 18 100 4"
          fill="none"
          stroke={wireColor}
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {bulbs.map((bulb, i) => (
        <span
          key={i}
          className="absolute block h-2.5 w-2 rounded-full"
          style={{
            left: `${bulb.x}%`,
            top: `${bulb.y}px`,
            transform: "translateX(-50%)",
            backgroundColor: bulb.color,
            boxShadow: `0 0 ${glowSize}px ${glowSize / 2}px ${bulb.color}`,
            animation: twinkle ? `fairy-twinkle ${twinkleSpeed}s ease-in-out ${bulb.delay}s infinite` : "none",
          }}
        />
      ))}
    </div>
  );
}

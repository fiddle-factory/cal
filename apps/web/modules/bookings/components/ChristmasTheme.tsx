"use client";

import type { CSSProperties, ReactNode } from "react";
import React from "react";

import { Icon } from "@calcom/ui/components/icon";

/**
 * "Cozy evening" Christmas palette, expressed as overrides of the app's design tokens
 * (see packages/config/theme/tokens.css) so every existing token utility
 * (bg-default, text-emphasis, border-subtle, …) picks up the festive colours.
 */
export const christmasEveningTokens = {
  "--cal-bg": "hsla(156, 42%, 12%, 1)",
  "--cal-bg-muted": "hsla(156, 42%, 12%, 1)",
  "--cal-bg-subtle": "hsla(156, 34%, 17%, 1)",
  "--cal-bg-emphasis": "hsla(156, 28%, 23%, 1)",
  "--cal-border": "hsla(43, 62%, 58%, 0.45)",
  "--cal-border-subtle": "hsla(43, 62%, 58%, 0.28)",
  "--cal-border-muted": "hsla(43, 62%, 58%, 0.16)",
  "--cal-border-booker": "hsla(43, 70%, 58%, 0.5)",
  "--cal-text-emphasis": "hsla(43, 82%, 70%, 1)",
  "--cal-text": "hsla(40, 45%, 91%, 1)",
  "--cal-text-subtle": "hsla(40, 22%, 74%, 1)",
  "--cal-text-muted": "hsla(40, 16%, 62%, 1)",
  "--cal-brand": "hsla(43, 78%, 62%, 1)",
  "--cal-brand-emphasis": "hsla(43, 78%, 70%, 1)",
  "--cal-brand-text": "hsla(156, 42%, 10%, 1)",
} as CSSProperties;

/** Midnight-pine backdrop with a soft warm glow behind the card. */
export const christmasEveningBackdrop: CSSProperties = {
  backgroundColor: "#0b1f19",
  backgroundImage:
    "radial-gradient(ellipse at 50% 0%, rgba(232, 184, 90, 0.18), transparent 55%), radial-gradient(ellipse at 50% 100%, rgba(10, 40, 32, 0.9), #07140f 70%)",
};

const BULB_COLORS = ["#F5C451", "#FFF1C9", "#E0523F", "#F5C451", "#FFB25C", "#FFF1C9"];

const SAG_DEPTH = 10;
const WIRE_TOP = 4;

/** A string of twinkling fairy lights hanging along the top edge of a card. */
export function FairyLights() {
  const [lightsOn, setLightsOn] = React.useState(true);
  const [twinkleSpeed, setTwinkleSpeed] = React.useState(2.4);
  const [glowSize, setGlowSize] = React.useState(10);
  const [bulbCount, setBulbCount] = React.useState(12);

  // geneditor-listener-start
  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="ChristmasLights-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.lightsOn === "boolean") setLightsOn(p.lightsOn);
      if (typeof p.twinkleSpeed === "number") setTwinkleSpeed(p.twinkleSpeed);
      if (typeof p.glowSize === "number") setGlowSize(p.glowSize);
      if (typeof p.bulbCount === "number") setBulbCount(p.bulbCount);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const count = Math.max(2, Math.round(bulbCount));
  // Each bulb hangs from the lowest point of its own sag in the wire.
  const segment = 100 / count;
  const wirePath = Array.from({ length: count })
    .map((_, i) => {
      const x0 = i * segment;
      const x1 = x0 + segment;
      const cx = x0 + segment / 2;
      return `${i === 0 ? `M${x0},${WIRE_TOP}` : ""} Q${cx},${WIRE_TOP + SAG_DEPTH * 2} ${x1},${WIRE_TOP}`;
    })
    .join(" ");
  const bulbTop = WIRE_TOP + SAG_DEPTH; // midpoint of a quadratic sag

  return (
    <div
      data-config-id="ChristmasLights-controls"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-10">
      <style>{`@keyframes cal-fairy-twinkle{0%,100%{opacity:1;filter:brightness(1.15)}50%{opacity:.35;filter:brightness(.7)}}`}</style>
      <svg
        className="absolute inset-x-0 top-0 h-7 w-full"
        viewBox={`0 0 100 ${WIRE_TOP + SAG_DEPTH * 2}`}
        preserveAspectRatio="none">
        <path d={wirePath} fill="none" stroke="#2c3b2f" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: count }).map((_, i) => {
        const color = BULB_COLORS[i % BULB_COLORS.length];
        return (
          <span
            key={i}
            className="absolute flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${segment * i + segment / 2}%`, top: bulbTop - 1 }}>
            <span className="h-1 w-1.5 rounded-[1px] bg-[#6b5a2e]" />
            <span
              className="h-3 w-2 rounded-full"
              style={{
                backgroundColor: color,
                boxShadow: lightsOn ? `0 0 ${glowSize}px ${glowSize / 3}px ${color}` : "none",
                opacity: lightsOn ? 1 : 0.35,
                animation: lightsOn
                  ? `cal-fairy-twinkle ${twinkleSpeed}s ease-in-out ${(-(i * 0.37) % twinkleSpeed).toFixed(
                      2
                    )}s infinite`
                  : "none",
              }}
            />
          </span>
        );
      })}
    </div>
  );
}

/** A glossy gold bauble with cap and hook, used to hold the success checkmark. */
export function OrnamentBadge({ children }: { children?: ReactNode }) {
  return (
    <div className="mx-auto flex w-14 flex-col items-center">
      <span className="h-2 w-2 rounded-full border border-[#c9962b]" />
      <span
        className="-mt-px h-2 w-4 rounded-t-sm"
        style={{ background: "linear-gradient(180deg, #e8cf8a, #8a6a24)" }}
      />
      <div
        className="relative flex h-14 w-14 items-center justify-center rounded-full"
        style={{
          background: "radial-gradient(circle at 32% 28%, #fff3c4 0%, #f2c75c 22%, #c9962b 55%, #7a5310 100%)",
          boxShadow: "0 0 24px 4px rgba(245, 196, 81, 0.35), inset 0 -4px 8px rgba(80, 50, 5, 0.45)",
        }}>
        <span className="absolute left-3 top-2.5 h-2.5 w-4 -rotate-[25deg] rounded-full bg-white/50 blur-[2px]" />
        {children ?? <Icon name="check" className="relative h-6 w-6 text-[#0f2e23]" />}
      </div>
    </div>
  );
}

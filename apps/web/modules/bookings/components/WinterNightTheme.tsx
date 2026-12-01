"use client";

import * as React from "react";

type WinterNightThemeProps = {
  children: React.ReactNode;
};

const FLAKE_POOL = 120;

// Deterministic pseudo-random so the snowfall looks the same on every render.
function seeded(index: number, salt: number) {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const FLAKES = Array.from({ length: FLAKE_POOL }, (_, i) => ({
  left: seeded(i, 1) * 100,
  restingTop: seeded(i, 7) * 100,
  size: 2 + seeded(i, 2) * 5,
  delay: -seeded(i, 3) * 20,
  speedFactor: 0.7 + seeded(i, 4) * 0.6,
  drift: 10 + seeded(i, 5) * 30,
  opacityFactor: 0.55 + seeded(i, 6) * 0.45,
}));

const STAR_COUNT = 34;

const STARS = Array.from({ length: STAR_COUNT }, (_, i) => ({
  left: seeded(i, 11) * 100,
  top: seeded(i, 12) * 55,
  size: 1.5 + seeded(i, 13) * 2.5,
  // Roughly one in five stars is a larger four-point sparkle.
  sparkle: seeded(i, 14) > 0.8,
  duration: 2 + seeded(i, 15) * 3,
  delay: -seeded(i, 16) * 5,
  gold: seeded(i, 17) > 0.6,
}));

// Pine silhouettes along the bottom edge: left position (%) and height (px).
const PINES = [
  { left: -2, height: 120 },
  { left: 4, height: 165 },
  { left: 10, height: 105 },
  { left: 15, height: 140 },
  { left: 24, height: 95 },
  { left: 33, height: 120 },
  { left: 61, height: 110 },
  { left: 69, height: 135 },
  { left: 78, height: 100 },
  { left: 90, height: 150 },
  { left: 96, height: 115 },
];

// Festive accents layered on top of the icy palette.
const FESTIVE_RED = "#c8283a";
const FESTIVE_GOLD = "#e3b341";
const PINE_GREEN = "#0e2a2a";
const PINE_GREEN_DEEP = "#0a1f22";

const PINE_PATH = "M30 0 L44 28 L37 28 L51 53 L42 53 L57 82 L3 82 L18 53 L9 53 L23 28 L16 28 Z";
const PINE_SNOW_PATH = "M30 0 L37.5 14 L33.5 12.5 L30 15.5 L26.5 12.5 L22.5 14 Z";

function Pine({ left, height, color }: { left: number; height: number; color: string }) {
  return (
    <svg
      viewBox="0 0 60 92"
      preserveAspectRatio="xMidYMax meet"
      style={{
        position: "absolute",
        bottom: 14,
        left: `${left}%`,
        height,
        width: (height * 60) / 92,
      }}>
      <path d={PINE_PATH} fill={color} />
      <rect x="26.5" y="82" width="7" height="10" fill={color} />
      <path d={PINE_SNOW_PATH} fill="#ffffff" opacity={0.85} />
    </svg>
  );
}

const TREE_LIGHTS = [
  { cx: 30, cy: 22, color: FESTIVE_RED },
  { cx: 25, cy: 36, color: FESTIVE_GOLD },
  { cx: 37, cy: 40, color: "#ffffff" },
  { cx: 20, cy: 56, color: FESTIVE_RED },
  { cx: 32, cy: 52, color: FESTIVE_GOLD },
  { cx: 42, cy: 60, color: FESTIVE_RED },
  { cx: 14, cy: 74, color: FESTIVE_GOLD },
  { cx: 27, cy: 70, color: "#ffffff" },
  { cx: 38, cy: 76, color: FESTIVE_GOLD },
  { cx: 48, cy: 74, color: FESTIVE_RED },
];

function DecoratedTree({ animate }: { animate: boolean }) {
  return (
    <svg
      viewBox="0 -12 60 104"
      style={{
        position: "absolute",
        bottom: 12,
        left: "48%",
        height: 190,
        width: (190 * 60) / 104,
        overflow: "visible",
      }}>
      <path d={PINE_PATH} fill="#123a33" />
      <rect x="26.5" y="82" width="7" height="10" fill="#3a2418" />
      {/* Garland swags */}
      <path d="M22 30 Q31 36 40 30" stroke={FESTIVE_GOLD} strokeWidth="1.2" fill="none" opacity={0.9} />
      <path d="M15 55 Q31 64 46 55" stroke={FESTIVE_GOLD} strokeWidth="1.2" fill="none" opacity={0.9} />
      {TREE_LIGHTS.map((light, i) => (
        <circle
          key={i}
          cx={light.cx}
          cy={light.cy}
          r={2.4}
          fill={light.color}
          style={{
            filter: `drop-shadow(0 0 2px ${light.color})`,
            transformBox: "fill-box",
            transformOrigin: "center",
            animation: animate
              ? `winter-night-twinkle ${1.6 + (i % 4) * 0.6}s ease-in-out ${-i * 0.37}s infinite`
              : undefined,
          }}
        />
      ))}
      {/* Star topper */}
      <path
        d="M30 -11 L32.4 -5.2 L38.6 -4.8 L33.8 -0.8 L35.4 5.2 L30 1.8 L24.6 5.2 L26.2 -0.8 L21.4 -4.8 L27.6 -5.2 Z"
        fill={FESTIVE_GOLD}
        style={{
          filter: `drop-shadow(0 0 4px ${FESTIVE_GOLD})`,
          transformBox: "fill-box",
          transformOrigin: "center",
          animation: animate ? "winter-night-twinkle 2.8s ease-in-out infinite" : undefined,
        }}
      />
    </svg>
  );
}

/**
 * Seasonal "snowy winter night" skin for page stories: a midnight backdrop
 * with falling snow, and icy blue / silver accents applied through the app's
 * own design tokens (the white card and all content stay untouched).
 * Festive touches: twinkling stars, snowy pine silhouettes with a decorated
 * tree, a red & gold ribbon on the card, a bauble-style checkmark and gold
 * sparkles around the heading.
 */
export function WinterNightTheme({ children }: WinterNightThemeProps) {
  const [backdropColor, setBackdropColor] = React.useState("#0b1630");
  const [accentColor, setAccentColor] = React.useState("#3b82c4");
  const [frostColor, setFrostColor] = React.useState("#e3f1fb");
  const [snowEnabled, setSnowEnabled] = React.useState(true);
  const [flakeCount, setFlakeCount] = React.useState(70);
  const [fallDuration, setFallDuration] = React.useState(12);
  const [flakeOpacity, setFlakeOpacity] = React.useState(1);

  const [reducedMotion, setReducedMotion] = React.useState(false);
  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(query.matches);
    const onChange = () => setReducedMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  // geneditor-listener-start
  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="WinterNightTheme-controls"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.backdropColor === "string") setBackdropColor(p.backdropColor);
      if (typeof p.accentColor === "string") setAccentColor(p.accentColor);
      if (typeof p.frostColor === "string") setFrostColor(p.frostColor);
      if (typeof p.snowEnabled === "boolean") setSnowEnabled(p.snowEnabled);
      if (typeof p.flakeCount === "number") setFlakeCount(p.flakeCount);
      if (typeof p.fallDuration === "number") setFallDuration(p.fallDuration);
      if (typeof p.flakeOpacity === "number") setFlakeOpacity(p.flakeOpacity);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const themeTokens = {
    // Midnight backdrop with a soft moonlit glow near the top.
    backgroundColor: backdropColor,
    backgroundImage: `radial-gradient(ellipse 80% 50% at 50% 0%, rgba(148, 190, 230, 0.22), transparent 70%), linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(0, 0, 0, 0.35) 100%)`,
    // White card, silver borders, icy blue accents — via the app's tokens.
    "--cal-bg": "#ffffff",
    "--cal-border-booker": "#c9d3df",
    "--cal-border-subtle": "#dde4ec",
    "--cal-bg-success": frostColor,
    "--color-green-600": accentColor,
    "--cal-brand": accentColor,
    "--winter-festive-red": FESTIVE_RED,
    "--winter-festive-gold": FESTIVE_GOLD,
  } as React.CSSProperties;

  const scope = '[data-config-id="WinterNightTheme-controls"] [data-testid="success-page"]';

  return (
    <div
      data-config-id="WinterNightTheme-controls"
      style={{
        ...themeTokens,
        position: "relative",
        minHeight: "100vh",
        overflow: "hidden",
        isolation: "isolate",
      }}>
      <style>{`
				@keyframes winter-night-snowfall {
					0% { transform: translate3d(0, -10vh, 0); }
					50% { transform: translate3d(var(--flake-drift), 50vh, 0); }
					100% { transform: translate3d(0, 110vh, 0); }
				}
				@keyframes winter-night-twinkle {
					0%, 100% { opacity: 1; transform: scale(1); }
					50% { opacity: 0.35; transform: scale(0.75); }
				}
				/* Red & gold ribbon along the top of the card */
				${scope} [role="dialog"] {
					box-shadow: inset 0 4px 0 var(--winter-festive-red), inset 0 6px 0 var(--winter-festive-gold);
				}
				/* Checkmark becomes a festive bauble: red & gold ring with a gold cap */
				${scope} .bg-cal-success {
					box-shadow: 0 0 0 3px var(--winter-festive-red), 0 0 0 5px var(--winter-festive-gold);
				}
				${scope} .bg-cal-success:not(.absolute) {
					position: relative;
				}
				${scope} .bg-cal-success::before {
					content: "";
					position: absolute;
					top: -10px;
					left: 50%;
					width: 12px;
					height: 6px;
					transform: translateX(-50%);
					border-radius: 2px;
					background: var(--winter-festive-gold);
				}
				${scope} .bg-cal-success::after {
					content: "";
					position: absolute;
					top: -17px;
					left: 50%;
					width: 8px;
					height: 8px;
					transform: translateX(-50%);
					border-radius: 9999px;
					border: 2px solid var(--winter-festive-gold);
				}
				/* Gold sparkles framing the heading */
				${scope} #modal-headline::before,
				${scope} #modal-headline::after {
					content: "✦";
					display: inline-block;
					font-size: 0.6em;
					vertical-align: middle;
					color: var(--winter-festive-gold);
				}
				${scope} #modal-headline::before {
					margin-inline-end: 0.6rem;
				}
				${scope} #modal-headline::after {
					margin-inline-start: 0.6rem;
					color: var(--winter-festive-red);
				}
			`}</style>
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        {STARS.map((star, i) => (
          <span
            key={i}
            style={{
              position: "absolute",
              top: `${star.top}%`,
              left: `${star.left}%`,
              width: star.sparkle ? star.size * 4 : star.size,
              height: star.sparkle ? star.size * 4 : star.size,
              borderRadius: star.sparkle ? 0 : "9999px",
              clipPath: star.sparkle
                ? "polygon(50% 0%, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0% 50%, 40% 40%)"
                : undefined,
              background: star.gold ? "#fbe7a8" : "#ffffff",
              boxShadow: star.sparkle ? undefined : `0 0 4px ${star.gold ? "#fbe7a8" : "#dcecff"}`,
              animation: reducedMotion
                ? undefined
                : `winter-night-twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
            }}
          />
        ))}
      </div>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 220,
          pointerEvents: "none",
          zIndex: 0,
        }}>
        {PINES.map((pine, i) => (
          <Pine
            key={i}
            left={pine.left}
            height={pine.height}
            color={i % 2 === 0 ? PINE_GREEN : PINE_GREEN_DEEP}
          />
        ))}
        <DecoratedTree animate={!reducedMotion} />
        {/* Snow bank */}
        <div
          style={{
            position: "absolute",
            left: "-5%",
            right: "-5%",
            bottom: 0,
            height: 26,
            borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
            background: "linear-gradient(180deg, #f4f9ff 0%, #c9dcef 100%)",
            boxShadow: "0 -2px 12px rgba(220, 236, 255, 0.35)",
          }}
        />
      </div>
      {snowEnabled && (
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}>
          {FLAKES.slice(0, Math.max(0, Math.round(flakeCount))).map((flake, i) => (
            <span
              key={i}
              style={
                {
                  position: "absolute",
                  top: reducedMotion ? `${flake.restingTop}%` : 0,
                  left: `${flake.left}%`,
                  width: flake.size,
                  height: flake.size,
                  borderRadius: "9999px",
                  background: "#ffffff",
                  boxShadow: "0 0 6px rgba(220, 236, 255, 0.8)",
                  opacity: flakeOpacity * flake.opacityFactor,
                  "--flake-drift": `${flake.drift}px`,
                  animation: reducedMotion
                    ? undefined
                    : `winter-night-snowfall ${fallDuration * flake.speedFactor}s linear ${flake.delay}s infinite`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}

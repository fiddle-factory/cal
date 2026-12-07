import classNames from "classnames";
import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";

/**
 * Celebration visuals for the booking confirmation page: a flat color-band header,
 * a solid success-green checkmark with flat concentric rings swirling behind it, a spiral
 * burst of flat confetti shapes, and staggered entrance animations.
 * The swirl runs at full speed until `slowdownStart` seconds, then eases toward a stop.
 * Strictly flat: solid fills from the design-system visualization tokens, no gradients
 * or shadows. Accent color, speeds and stagger are CSS custom properties set on the card.
 */

export const CELEBRATION_PALETTE = [
  "var(--cal-bg-visualization-1-emphasis)",
  "var(--cal-bg-visualization-2-emphasis)",
  "var(--cal-bg-visualization-3-emphasis)",
  "var(--cal-bg-visualization-4-emphasis)",
  "var(--cal-bg-visualization-5-emphasis)",
  "var(--cal-bg-visualization-6-emphasis)",
];

export const getCelebrationVars = ({
  accentColor,
  animationSpeed,
  staggerDelay,
  swirlSpeed,
}: {
  accentColor: string;
  animationSpeed: number;
  staggerDelay: number;
  swirlSpeed: number;
}) =>
  ({
    "--celebrate-accent": accentColor,
    "--celebrate-speed": String(Math.max(animationSpeed, 0.05)),
    "--celebrate-stagger": `${staggerDelay}ms`,
    "--celebrate-swirl": String(Math.max(swirlSpeed, 0)),
  }) as CSSProperties;

const MAX_STAGGERED_CHILDREN = 40;

const staggerRules = Array.from({ length: MAX_STAGGERED_CHILDREN }, (_, i) => {
  const n = i + 1;
  return `.cal-celebrate-stagger > :nth-child(${n}), .cal-celebrate-pop > :nth-child(${n}) { --celebrate-i: ${n}; }`;
}).join("\n");

const celebrationCss = `
@keyframes cal-celebrate-fade-up {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
@keyframes cal-celebrate-pop-in {
  0% { opacity: 0; transform: scale(0.4); }
  60% { opacity: 1; transform: scale(1.12); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes cal-celebrate-draw {
  to { stroke-dashoffset: 0; }
}
@keyframes cal-celebrate-swirl-in {
  from { opacity: 0; transform: scale(0.3) rotate(-180deg); }
  to { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes cal-celebrate-spiral {
  0% { opacity: 0; transform: rotate(var(--celebrate-angle)) translateX(0) rotate(0deg) scale(0.4); }
  12% { opacity: 1; }
  75% { opacity: 1; }
  100% {
    opacity: 0;
    transform: rotate(calc(var(--celebrate-angle) + var(--celebrate-turn))) translateX(var(--celebrate-radius)) rotate(var(--celebrate-spin)) scale(1);
  }
}
.cal-celebrate-band {
  animation: cal-celebrate-fade-up calc(500ms / var(--celebrate-speed)) ease-out both;
}
.cal-celebrate-badge {
  animation: cal-celebrate-pop-in calc(600ms / var(--celebrate-speed)) cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
.cal-celebrate-swirl {
  animation: cal-celebrate-swirl-in calc(900ms / var(--celebrate-speed)) cubic-bezier(0.22, 1, 0.36, 1) both;
}
.cal-celebrate-ring {
  transform-origin: 64px 64px;
  transform-box: view-box;
}
.cal-celebrate-check {
  stroke-dasharray: 24;
  stroke-dashoffset: 24;
  animation: cal-celebrate-draw calc(450ms / var(--celebrate-speed)) ease-out calc(350ms / var(--celebrate-speed)) forwards;
}
.cal-celebrate-confetti-piece {
  animation: cal-celebrate-spiral calc(var(--celebrate-duration) / var(--celebrate-speed)) cubic-bezier(0.2, 0.6, 0.4, 1) calc(var(--celebrate-delay) / var(--celebrate-speed)) both;
}
.cal-celebrate-fade {
  animation: cal-celebrate-fade-up calc(500ms / var(--celebrate-speed)) ease-out both;
  animation-delay: calc(var(--celebrate-base-delay, 0ms) / var(--celebrate-speed));
}
.cal-celebrate-stagger > * {
  animation: cal-celebrate-fade-up calc(500ms / var(--celebrate-speed)) ease-out both;
  animation-delay: calc((var(--celebrate-base-delay, 0ms) + var(--celebrate-stagger) * var(--celebrate-i, 1)) / var(--celebrate-speed));
}
.cal-celebrate-pop > * {
  animation: cal-celebrate-pop-in calc(450ms / var(--celebrate-speed)) cubic-bezier(0.34, 1.56, 0.64, 1) both;
  animation-delay: calc((var(--celebrate-base-delay, 0ms) + var(--celebrate-stagger) * var(--celebrate-i, 1)) / var(--celebrate-speed));
  transition: border-color 150ms ease, color 150ms ease, transform 150ms ease;
}
.cal-celebrate-pop > *:hover {
  border-color: var(--celebrate-accent);
  color: var(--celebrate-accent);
  transform: translateY(-2px);
}
${staggerRules}
@media (prefers-reduced-motion: reduce) {
  .cal-celebrate-band,
  .cal-celebrate-badge,
  .cal-celebrate-swirl,
  .cal-celebrate-fade,
  .cal-celebrate-stagger > *,
  .cal-celebrate-pop > * {
    animation: none;
  }
  .cal-celebrate-check {
    animation: none;
    stroke-dashoffset: 0;
  }
  .cal-celebrate-confetti {
    display: none;
  }
}
`;

export function CelebrationStyles() {
  return <style>{celebrationCss}</style>;
}

/** Flat header band made of solid color segments (no gradient). */
export function CelebrationStrip() {
  return (
    <div aria-hidden="true" className="cal-celebrate-band absolute inset-x-0 top-0 flex h-1.5">
      <span className="flex-1" style={{ backgroundColor: "var(--celebrate-accent)" }} />
      {CELEBRATION_PALETTE.map((color) => (
        <span key={color} className="flex-1" style={{ backgroundColor: color }} />
      ))}
    </div>
  );
}

const SWIRL_RINGS = [
  { r: 36, width: 5, dash: "10 6", color: CELEBRATION_PALETTE[4], seconds: 5, reverse: false },
  { r: 45, width: 5, dash: "18 8", color: CELEBRATION_PALETTE[0], seconds: 7, reverse: true },
  { r: 54, width: 5, dash: "6 6", color: CELEBRATION_PALETTE[2], seconds: 9, reverse: false },
  { r: 62, width: 3, dash: "24 10", color: CELEBRATION_PALETTE[5], seconds: 12, reverse: true },
];

/** Seconds for the swirl to lose ~63% of its speed once the slowdown begins. */
const SLOWDOWN_EASE_SECONDS = 3;
/** Speed factor below which the swirl is treated as stopped. */
const STOPPED_FACTOR = 0.003;

/**
 * Drives the swirl rings: full speed until `slowdownStart` seconds, then an exponential
 * ease toward a stop. Rotation is integrated frame by frame, so speed changes never jump.
 * Skipped entirely when the user prefers reduced motion.
 */
function useSwirlRotation(swirlSpeed: number, slowdownStart: number) {
  const ringRefs = useRef<Array<SVGCircleElement | null>>([]);
  const anglesRef = useRef<number[]>(SWIRL_RINGS.map(() => 0));
  const speedRef = useRef(swirlSpeed);
  speedRef.current = swirlSpeed;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const startDelay = Math.max(0, slowdownStart);
    let frame = 0;
    let startedAt: number | null = null;
    let last: number | null = null;

    const tick = (now: number) => {
      if (startedAt === null) startedAt = now;
      const dt = last === null ? 0 : Math.min((now - last) / 1000, 0.1);
      last = now;
      const elapsed = (now - startedAt) / 1000;
      const factor = elapsed <= startDelay ? 1 : Math.exp(-(elapsed - startDelay) / SLOWDOWN_EASE_SECONDS);
      const speed = Math.max(speedRef.current, 0) * factor;

      SWIRL_RINGS.forEach((ring, i) => {
        const degPerSecond = (360 / ring.seconds) * (ring.reverse ? -1 : 1);
        anglesRef.current[i] = (anglesRef.current[i] + degPerSecond * speed * dt) % 360;
        const el = ringRefs.current[i];
        if (el) el.style.transform = `rotate(${anglesRef.current[i]}deg)`;
      });

      if (factor > STOPPED_FACTOR) frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [slowdownStart]);

  return ringRefs;
}

export function CelebrationCheckmark({
  swirlSpeed = 1,
  slowdownStart = 5,
  confettiCount = 0,
}: {
  swirlSpeed?: number;
  slowdownStart?: number;
  confettiCount?: number;
}) {
  const ringRefs = useSwirlRotation(swirlSpeed, slowdownStart);
  return (
    <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
      <svg
        aria-hidden="true"
        viewBox="0 0 128 128"
        className="cal-celebrate-swirl pointer-events-none absolute inset-0 h-40 w-40">
        {SWIRL_RINGS.map((ring, i) => (
          <circle
            key={ring.r}
            ref={(el) => {
              ringRefs.current[i] = el;
            }}
            className="cal-celebrate-ring"
            cx={64}
            cy={64}
            r={ring.r}
            fill="none"
            stroke={ring.color}
            strokeWidth={ring.width}
            strokeDasharray={ring.dash}
            strokeLinecap="round"
          />
        ))}
      </svg>
      <span className="cal-celebrate-badge bg-semantic-success-emphasis relative flex h-16 w-16 items-center justify-center rounded-full">
        <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden="true">
          <path
            className="cal-celebrate-check"
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="white"
            strokeWidth={2.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {confettiCount > 0 && <CelebrationConfetti count={confettiCount} />}
    </div>
  );
}

// Deterministic pseudo-random so server and client render the same confetti.
const seeded = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const CONFETTI_SHAPES = ["circle", "square", "bar", "triangle"] as const;

/**
 * Flat confetti shapes spiralling out from behind the checkmark. Render it inside the
 * checkmark so the burst originates at its center; the card clips the overflow.
 */
export function CelebrationConfetti({ count }: { count: number }) {
  const pieces = Math.max(0, Math.min(80, Math.round(count)));
  if (!pieces) return null;
  return (
    <div aria-hidden="true" className="cal-celebrate-confetti pointer-events-none absolute inset-0">
      <div className="absolute left-1/2 top-1/2 h-0 w-0">
        {Array.from({ length: pieces }, (_, i) => {
          const size = 6 + seeded(i, 2) * 6;
          const shape = CONFETTI_SHAPES[i % CONFETTI_SHAPES.length];
          const color =
            i % 7 === 0 ? "var(--celebrate-accent)" : CELEBRATION_PALETTE[i % CELEBRATION_PALETTE.length];
          const baseStyle = {
            "--celebrate-angle": `${Math.round((360 / pieces) * i + seeded(i, 1) * 20)}deg`,
            "--celebrate-turn": `${Math.round(200 + seeded(i, 3) * 160)}deg`,
            "--celebrate-radius": `${Math.round(120 + seeded(i, 4) * 200)}px`,
            "--celebrate-spin": `${Math.round((seeded(i, 5) - 0.5) * 1080)}deg`,
            "--celebrate-delay": `${Math.round(seeded(i, 6) * 400)}ms`,
            "--celebrate-duration": `${Math.round(1800 + seeded(i, 7) * 1200)}ms`,
          } as CSSProperties;
          const shapeStyle: CSSProperties =
            shape === "triangle"
              ? {
                  width: 0,
                  height: 0,
                  borderLeft: `${size / 2}px solid transparent`,
                  borderRight: `${size / 2}px solid transparent`,
                  borderBottom: `${size}px solid ${color}`,
                }
              : {
                  width: shape === "bar" ? size * 0.5 : size,
                  height: shape === "bar" ? size * 1.8 : size,
                  backgroundColor: color,
                };
          return (
            <span
              key={i}
              className={classNames(
                "cal-celebrate-confetti-piece absolute left-0 top-0",
                shape === "circle" && "rounded-full"
              )}
              style={{ ...baseStyle, ...shapeStyle }}
            />
          );
        })}
      </div>
    </div>
  );
}

const CHIP_TONES = {
  pink: "bg-visualization-1-subtle text-visualization-1",
  purple: "bg-visualization-2-subtle text-visualization-2",
  blue: "bg-visualization-3-subtle text-visualization-3",
  green: "bg-visualization-4-subtle text-visualization-4",
  orange: "bg-visualization-6-subtle text-visualization-6",
} as const;

export function DetailChip({ tone, children }: { tone: keyof typeof CHIP_TONES; children: ReactNode }) {
  return (
    <span
      className={classNames(
        "inline-flex items-center rounded-md px-2 py-0.5 text-sm font-medium",
        CHIP_TONES[tone]
      )}>
      {children}
    </span>
  );
}

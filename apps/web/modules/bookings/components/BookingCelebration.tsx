import classNames from "classnames";
import type { CSSProperties, ReactNode } from "react";

/**
 * Celebration visuals for the booking confirmation page: gradient accent strip,
 * animated success checkmark, confetti burst and staggered entrance animations.
 * Colors come from the design-system visualization tokens; the accent color,
 * speed and stagger are driven by CSS custom properties set on the card.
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
}: {
  accentColor: string;
  animationSpeed: number;
  staggerDelay: number;
}) =>
  ({
    "--celebrate-accent": accentColor,
    "--celebrate-speed": String(Math.max(animationSpeed, 0.05)),
    "--celebrate-stagger": `${staggerDelay}ms`,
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
@keyframes cal-celebrate-ring {
  0% { opacity: 0.55; transform: scale(0.8); }
  100% { opacity: 0; transform: scale(2.1); }
}
@keyframes cal-celebrate-confetti {
  0% { opacity: 0; transform: translate3d(0, -12px, 0) rotate(0deg); }
  10% { opacity: 1; }
  100% { opacity: 0; transform: translate3d(var(--celebrate-drift), 260px, 0) rotate(var(--celebrate-spin)); }
}
@keyframes cal-celebrate-shimmer {
  0% { background-position: 0% 50%; }
  100% { background-position: 200% 50%; }
}
.cal-celebrate-strip {
  background-image: linear-gradient(90deg, var(--celebrate-accent), ${CELEBRATION_PALETTE[0]}, ${CELEBRATION_PALETTE[5]}, ${CELEBRATION_PALETTE[4]}, ${CELEBRATION_PALETTE[2]}, var(--celebrate-accent));
  background-size: 200% 100%;
  animation: cal-celebrate-shimmer calc(6s / var(--celebrate-speed)) linear infinite;
}
.cal-celebrate-glow {
  background: radial-gradient(closest-side, color-mix(in srgb, var(--celebrate-accent) 22%, transparent), transparent);
}
.cal-celebrate-badge {
  background-image: linear-gradient(135deg, var(--celebrate-accent), ${CELEBRATION_PALETTE[0]});
  box-shadow: 0 8px 24px -6px color-mix(in srgb, var(--celebrate-accent) 55%, transparent);
  animation: cal-celebrate-pop-in calc(600ms / var(--celebrate-speed)) cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
.cal-celebrate-ring {
  border: 2px solid var(--celebrate-accent);
  animation: cal-celebrate-ring calc(1100ms / var(--celebrate-speed)) ease-out calc(250ms / var(--celebrate-speed)) both;
}
.cal-celebrate-check {
  stroke-dasharray: 24;
  stroke-dashoffset: 24;
  animation: cal-celebrate-draw calc(450ms / var(--celebrate-speed)) ease-out calc(350ms / var(--celebrate-speed)) forwards;
}
.cal-celebrate-confetti-piece {
  animation: cal-celebrate-confetti calc(var(--celebrate-duration) / var(--celebrate-speed)) cubic-bezier(0.2, 0.6, 0.4, 1) calc(var(--celebrate-delay) / var(--celebrate-speed)) both;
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
  .cal-celebrate-strip,
  .cal-celebrate-badge,
  .cal-celebrate-fade,
  .cal-celebrate-stagger > *,
  .cal-celebrate-pop > * {
    animation: none;
  }
  .cal-celebrate-check {
    animation: none;
    stroke-dashoffset: 0;
  }
  .cal-celebrate-ring,
  .cal-celebrate-confetti {
    display: none;
  }
}
`;

export function CelebrationStyles() {
  return <style>{celebrationCss}</style>;
}

export function CelebrationStrip() {
  return <div aria-hidden="true" className="cal-celebrate-strip absolute inset-x-0 top-0 h-1.5" />;
}

export function CelebrationCheckmark() {
  return (
    <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
      <span aria-hidden="true" className="cal-celebrate-glow absolute -inset-8 rounded-full" />
      <span aria-hidden="true" className="cal-celebrate-ring absolute inset-0 rounded-full" />
      <span className="cal-celebrate-badge relative flex h-14 w-14 items-center justify-center rounded-full">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" aria-hidden="true">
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
    </div>
  );
}

// Deterministic pseudo-random so server and client render the same confetti.
const seeded = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function CelebrationConfetti({ count }: { count: number }) {
  const pieces = Math.max(0, Math.min(80, Math.round(count)));
  if (!pieces) return null;
  return (
    <div
      aria-hidden="true"
      className="cal-celebrate-confetti pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden">
      {Array.from({ length: pieces }, (_, i) => {
        const left = seeded(i, 1) * 100;
        const size = 5 + seeded(i, 2) * 5;
        const isCircle = seeded(i, 3) > 0.6;
        const color = i % 7 === 0 ? "var(--celebrate-accent)" : CELEBRATION_PALETTE[i % CELEBRATION_PALETTE.length];
        return (
          <span
            key={i}
            className={classNames("cal-celebrate-confetti-piece absolute top-0", isCircle && "rounded-full")}
            style={
              {
                left: `${left}%`,
                width: size,
                height: isCircle ? size : size * 1.8,
                backgroundColor: color,
                "--celebrate-drift": `${(seeded(i, 4) - 0.5) * 80}px`,
                "--celebrate-spin": `${(seeded(i, 5) - 0.5) * 900}deg`,
                "--celebrate-delay": `${Math.round(seeded(i, 6) * 500)}ms`,
                "--celebrate-duration": `${Math.round(1600 + seeded(i, 7) * 1200)}ms`,
              } as CSSProperties
            }
          />
        );
      })}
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

export function DetailChip({
  tone,
  children,
}: {
  tone: keyof typeof CHIP_TONES;
  children: ReactNode;
}) {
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

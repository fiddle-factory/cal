import classNames from "@calcom/ui/classNames";

type HollyGarlandProps = {
  className?: string;
};

const BERRY = "#b91c1c";
const BERRY_HIGHLIGHT = "#fca5a5";
const HOLLY = "#166534";
const HOLLY_DARK = "#14532d";
const PINE = "#15803d";

// Holly leaf drawn pointing right from its base at (0,0).
const LEAF_PATH =
  "M0 0 C4 -6 8 -3 11 -7 C12 -3 16 -4 19 -7 C19 -3 23 -2 26 -4 C24 0 26 3 28 0 C25 5 22 3 19 7 C16 4 12 6 11 7 C8 3 4 6 0 0 Z";

const HollySprig = ({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
    <path d={LEAF_PATH} fill={HOLLY} transform="rotate(-25)" />
    <path d={LEAF_PATH} fill={HOLLY_DARK} transform="rotate(205) scale(1 -1)" />
    <circle cx="-1" cy="-3" r="3.6" fill={BERRY} />
    <circle cx="4" cy="1" r="3.6" fill={BERRY} />
    <circle cx="-2" cy="4" r="3.6" fill={BERRY} />
    <circle cx="-2.2" cy="-4.2" r="1" fill={BERRY_HIGHLIGHT} />
    <circle cx="2.8" cy="-0.2" r="1" fill={BERRY_HIGHLIGHT} />
  </g>
);

// Pine needles fanned along the swag curve.
const needles = Array.from({ length: 34 }, (_, i) => {
  const t = i / 33;
  const x = t * 600;
  // Follow the two swags of the garland rope: dips at 25% and 75% of the width.
  const y = 20.5 - 10.5 * Math.cos(t * Math.PI * 4);
  return { x, y, rot: (i % 2 === 0 ? -1 : 1) * (30 + (i % 3) * 10) };
});

/**
 * Decorative pine-and-holly garland for festive card headers.
 */
export const HollyGarland = ({ className }: HollyGarlandProps) => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox="0 0 600 48"
    preserveAspectRatio="none"
    className={classNames("pointer-events-none block h-12 w-full", className)}>
    <path
      d="M0 10 Q150 52 300 10 Q450 52 600 10"
      fill="none"
      stroke={HOLLY_DARK}
      strokeWidth="3"
      strokeLinecap="round"
    />
    {needles.map(({ x, y, rot }) => (
      <g key={`needle-${x}`} transform={`translate(${x} ${y})`}>
        <path
          d="M0 0 L-9 -5"
          stroke={PINE}
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${rot})`}
        />
        <path
          d="M0 0 L9 -5"
          stroke={HOLLY}
          strokeWidth="2"
          strokeLinecap="round"
          transform={`rotate(${-rot})`}
        />
        <path
          d="M0 0 L0 8"
          stroke={PINE}
          strokeWidth="1.6"
          strokeLinecap="round"
          transform={`rotate(${rot / 2})`}
        />
      </g>
    ))}
    <HollySprig x={18} y={12} />
    <HollySprig x={150} y={31} />
    <HollySprig x={300} y={12} />
    <HollySprig x={450} y={31} flip />
    <HollySprig x={582} y={12} flip />
  </svg>
);

export default HollyGarland;

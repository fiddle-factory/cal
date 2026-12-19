const BULB_COUNT = 13;

type ChristmasFairyLightsProps = {
  bulbColor: string;
  wireColor: string;
  twinkleSpeed: number;
  glowSize: number;
};

/**
 * A draped string of warm fairy lights for the top edge of a festive card.
 * Bulbs twinkle out of phase so the strand feels alive without being busy.
 */
export function ChristmasFairyLights({ bulbColor, wireColor, twinkleSpeed, glowSize }: ChristmasFairyLightsProps) {
  const bulbs = Array.from({ length: BULB_COUNT }, (_, i) => {
    const x = ((i + 0.5) / BULB_COUNT) * 100;
    // hang each bulb from the wire: two swags, ~3 → 14.5 viewBox units, rendered at 1.2px per unit
    const t = (x % 50) / 50;
    const wireY = (3 + 46 * t * (1 - t)) * 1.2;
    return { x, y: wireY - 1, delay: (i * 0.37) % 1.6 };
  });

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-10">
      <style>{`
        @keyframes cal-fairy-twinkle {
          0%, 100% { opacity: 1; }
          45% { opacity: 0.35; }
          60% { opacity: 0.9; }
        }
      `}</style>
      <svg className="absolute inset-x-0 top-0 h-6 w-full" viewBox="0 0 100 20" preserveAspectRatio="none">
        <path
          d="M0 2 Q25 26 50 4 Q75 26 100 2"
          fill="none"
          stroke={wireColor}
          strokeWidth="0.6"
          vectorEffect="non-scaling-stroke"
          style={{ strokeWidth: 1.5 }}
        />
      </svg>
      {bulbs.map((bulb, i) => (
        <span
          key={i}
          className="absolute block h-2.5 w-2 rounded-full"
          style={{
            left: `calc(${bulb.x}% - 4px)`,
            top: `${bulb.y}px`,
            backgroundColor: bulbColor,
            boxShadow: `0 0 ${glowSize}px ${glowSize / 2}px ${bulbColor}`,
            animation: `cal-fairy-twinkle ${twinkleSpeed}s ease-in-out ${bulb.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

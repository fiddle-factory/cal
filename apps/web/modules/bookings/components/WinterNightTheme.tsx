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

/**
 * Seasonal "snowy winter night" skin for page stories: a midnight backdrop
 * with falling snow, and icy blue / silver accents applied through the app's
 * own design tokens (the white card and all content stay untouched).
 */
export function WinterNightTheme({ children }: WinterNightThemeProps) {
	const [backdropColor, setBackdropColor] = React.useState("#0b1630");
	const [accentColor, setAccentColor] = React.useState("#3b82c4");
	const [frostColor, setFrostColor] = React.useState("#e3f1fb");
	const [snowEnabled, setSnowEnabled] = React.useState(true);
	const [flakeCount, setFlakeCount] = React.useState(70);
	const [fallDuration, setFallDuration] = React.useState(14);
	const [flakeOpacity, setFlakeOpacity] = React.useState(0.85);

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
	} as React.CSSProperties;

	return (
		<div
			data-config-id="WinterNightTheme-controls"
			style={{
				...themeTokens,
				position: "relative",
				minHeight: "100vh",
				overflow: "hidden",
				isolation: "isolate",
			}}
		>
			<style>{`
				@keyframes winter-night-snowfall {
					0% { transform: translate3d(0, -10vh, 0); }
					50% { transform: translate3d(var(--flake-drift), 50vh, 0); }
					100% { transform: translate3d(0, 110vh, 0); }
				}
			`}</style>
			{snowEnabled && (
				<div
					aria-hidden="true"
					style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}
				>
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

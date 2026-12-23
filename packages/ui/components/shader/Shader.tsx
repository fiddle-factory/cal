"use client";

import React from "react";

import classNames from "@calcom/ui/classNames";

export interface ShaderProps {
  /** Animation speed multiplier (0 = still). */
  speed?: number;
  /** Noise zoom: higher values show smaller, busier features. */
  scale?: number;
  /** Strength of the domain-warp distortion. */
  distortion?: number;
  /** Gradient colors as 6-digit hex strings. */
  colorA?: string;
  colorB?: string;
  colorC?: string;
  /** Additive brightness offset (-0.5 … 0.5). */
  brightness?: number;
  /** Contrast multiplier around mid-grey. */
  contrast?: number;
  /** Film grain amount (0 … 0.3). */
  grain?: number;
  /** Freeze the animation on its current frame. */
  paused?: boolean;
  /** Show a liquid-glass panel over the gradient. */
  glass?: boolean;
  /** How strongly the glass bends the gradient behind it (0 … 2). */
  glassRefraction?: number;
  /** Size of the glass panel relative to the shorter side (0.4 … 1.6). */
  glassScale?: number;
  /** Colour fringing along the glass edges (0 … 2). */
  glassAberration?: number;
  /** Specular highlight and fresnel sheen intensity (0 … 2). */
  glassHighlight?: number;
  /** Frosted blur inside the glass (0 … 1). */
  glassFrost?: number;
  /** Glass tint colour as a 6-digit hex string. */
  glassTint?: string;
  /** Opacity of the glass tint (0 … 1). */
  glassTintOpacity?: number;
  /** Panel width relative to the shorter side, before glassScale (0.1 … 2). */
  glassWidth?: number;
  /** Panel height relative to the shorter side, before glassScale (0.1 … 2). */
  glassHeight?: number;
  /** Corner radius as a fraction of the shorter half-side (0 … 1). */
  glassRadius?: number;
  /** Horizontal panel offset from centre (-1 … 1). */
  glassX?: number;
  /** Vertical panel offset from centre (-1 … 1). */
  glassY?: number;
  /** How far the panel drifts with the flow (0 = static). */
  glassDrift?: number;
  /** Edge thickness / bevel width (0.01 … 0.4). */
  glassBevel?: number;
  /** Index of refraction (1 = no bending, 1.5 = default glass). */
  glassIor?: number;
  /** Liquid ripple amount on the surface (0 … 0.5). */
  glassRipple?: number;
  /** Ripple animation speed multiplier (0 … 5). */
  glassRippleSpeed?: number;
  /** Direction the highlight comes from, in degrees. */
  glassHighlightAngle?: number;
  /** Highlight colour as a 6-digit hex string. */
  glassHighlightColor?: string;
  /** Rim line width multiplier (0 … 5). */
  glassRimWidth?: number;
  /** Drop shadow strength (0 … 1). */
  glassShadow?: number;
  className?: string;
}

const VERTEX_SHADER = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_scale;
uniform float u_distortion;
uniform vec3 u_colorA;
uniform vec3 u_colorB;
uniform vec3 u_colorC;
uniform float u_brightness;
uniform float u_contrast;
uniform float u_grain;
uniform float u_glass;
uniform float u_glassRefraction;
uniform float u_glassScale;
uniform float u_glassAberration;
uniform float u_glassHighlight;
uniform float u_glassFrost;
uniform vec3 u_glassTint;
uniform float u_glassTintOpacity;
uniform vec2 u_glassSize;
uniform float u_glassRadius;
uniform vec2 u_glassPosition;
uniform float u_glassDrift;
uniform float u_glassBevel;
uniform float u_glassIor;
uniform float u_glassRipple;
uniform float u_glassRippleSpeed;
uniform vec2 u_glassLightDir;
uniform vec3 u_glassHighlightColor;
uniform float u_glassRimWidth;
uniform float u_glassShadow;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rotation = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p = rotation * p;
    amplitude *= 0.5;
  }
  return value;
}

// Flowing noise gradient at point p (already multiplied by u_scale).
vec3 scene(vec2 p, float t) {
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + vec2(t * 0.6, t * 0.2)),
    fbm(p + vec2(5.2, 1.3) - vec2(t * 0.3, t * 0.5))
  );
  vec2 r = vec2(
    fbm(p + u_distortion * 4.0 * q + vec2(1.7, 9.2) + 0.5 * t),
    fbm(p + u_distortion * 4.0 * q + vec2(8.3, 2.8) - 0.4 * t)
  );
  float f = fbm(p + u_distortion * 4.0 * r);

  vec3 color = mix(u_colorA, u_colorB, smoothstep(0.15, 0.85, f));
  color = mix(color, u_colorC, smoothstep(0.35, 1.0, length(r) * 0.75) * 0.85);
  color *= 0.85 + 0.3 * f;
  return color;
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  float t = u_time * 0.12;
  float px = 1.5 / min(u_resolution.x, u_resolution.y);

  vec3 color = vec3(0.0);

  if (u_glass < 0.5) {
    color = scene(uv * u_scale, t);
  } else {
    // Glass panel: a rounded rectangle that drifts gently with the flow.
    vec2 halfSize = u_glassSize * 0.5 * u_glassScale;
    float radius = min(halfSize.x, halfSize.y) * u_glassRadius;
    vec2 gp = uv - u_glassPosition - vec2(sin(t * 1.3), cos(t * 1.1)) * u_glassDrift;
    float d = sdRoundBox(gp, halfSize, radius);
    float mask = 1.0 - smoothstep(-px, px, d);

    if (mask < 1.0) {
      vec3 bg = scene(uv * u_scale, t);
      // Soft drop shadow below the panel.
      float ds = sdRoundBox(gp + vec2(0.0, 0.03), halfSize, radius);
      bg *= 1.0 - u_glassShadow * (1.0 - smoothstep(0.0, 0.09, ds));
      color = bg;
    }

    if (mask > 0.0) {
      // Smooth height field: a cubic bevel that is steepest at the rim.
      float bevel = u_glassBevel * u_glassScale;
      float x = clamp(-d / bevel, 0.0, 1.0);
      float edge = 1.0 - x;
      float slope = 3.0 * edge * edge;
      vec2 e = vec2(0.0015, 0.0);
      vec2 gd = vec2(
        sdRoundBox(gp + e.xy, halfSize, radius) - sdRoundBox(gp - e.xy, halfSize, radius),
        sdRoundBox(gp + e.yx, halfSize, radius) - sdRoundBox(gp - e.yx, halfSize, radius)
      ) / (2.0 * e.x);
      // Outward-facing surface normal (xy), plus a faint liquid ripple.
      vec2 n = gd * slope;
      float rt = t * u_glassRippleSpeed;
      n += (vec2(noise(gp * 7.0 + rt), noise(gp * 7.0 + 3.1 - rt)) - 0.5) * u_glassRipple;

      // Refraction: bend toward the centre like a convex lens (IOR 1.5 = 1x).
      float bend = u_glassRefraction * (u_glassIor - 1.0) * 2.0;
      vec2 offset = -n * bend * 0.12 - gp * 0.12 * bend;
      vec2 dir = normalize(n + vec2(1e-4));
      float ca = u_glassAberration * 0.025 * (0.15 + edge);

      float taps = u_glassFrost > 0.001 ? 3.0 : 1.0;
      float jitter = hash(gl_FragCoord.xy) * 6.2831;
      vec3 glassColor = vec3(0.0);
      for (int i = 0; i < 3; i++) {
        if (float(i) >= taps) break;
        float a = jitter + float(i) * 2.0944;
        vec2 o = vec2(cos(a), sin(a)) * u_glassFrost * 0.05;
        vec2 sp = uv + offset + o;
        glassColor.r += scene((sp + dir * ca) * u_scale, t).r;
        glassColor.g += scene(sp * u_scale, t).g;
        glassColor.b += scene((sp - dir * ca) * u_scale, t).b;
      }
      glassColor /= taps;

      // Frost lifts and softens the colour slightly.
      glassColor = mix(glassColor, vec3(dot(glassColor, vec3(0.333))) + 0.06, u_glassFrost * 0.25);
      glassColor = mix(glassColor, u_glassTint, u_glassTintOpacity);

      // Specular highlight, fresnel sheen and a thin rim.
      vec2 lightDir = u_glassLightDir;
      float spec = pow(max(dot(dir, lightDir), 0.0), 6.0) * pow(edge, 1.5);
      float fresnel = pow(edge, 3.0);
      float streak = (1.0 - smoothstep(0.0, 0.05, abs(gp.x + gp.y * 0.6 + 0.12 * u_glassScale))) * x;
      float rimPx = px * u_glassRimWidth;
      float rim = 1.0 - smoothstep(0.0, rimPx * 2.0, abs(d + rimPx));
      glassColor += (spec * 0.9 + fresnel * 0.3 + streak * 0.12 + rim * 0.35) * u_glassHighlight * u_glassHighlightColor;

      color = mix(color, glassColor, mask);
    }
  }

  color = (color - 0.5) * u_contrast + 0.5 + u_brightness;

  float g = hash(gl_FragCoord.xy + fract(u_time * 7.13) * 100.0) - 0.5;
  color += g * u_grain;

  gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return [0, 0, 0];
  const value = parseInt(match[1], 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(`Shader compile failed: ${gl.getShaderInfoLog(shader)}`);
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function Shader({
  speed: initialSpeed = 1,
  scale: initialScale = 1.6,
  distortion: initialDistortion = 0.6,
  colorA: initialColorA = "#0b1026",
  colorB: initialColorB = "#5b5bf0",
  colorC: initialColorC = "#f5a3c7",
  brightness: initialBrightness = 0,
  contrast: initialContrast = 1.1,
  grain: initialGrain = 0.06,
  paused: initialPaused = false,
  glass: initialGlass = true,
  glassRefraction: initialGlassRefraction = 0.7,
  glassScale: initialGlassScale = 1,
  glassAberration: initialGlassAberration = 0.6,
  glassHighlight: initialGlassHighlight = 0.8,
  glassFrost: initialGlassFrost = 0.2,
  glassTint: initialGlassTint = "#ffffff",
  glassTintOpacity: initialGlassTintOpacity = 0.08,
  glassWidth: initialGlassWidth = 0.68,
  glassHeight: initialGlassHeight = 0.44,
  glassRadius: initialGlassRadius = 0.55,
  glassX: initialGlassX = 0,
  glassY: initialGlassY = 0,
  glassDrift: initialGlassDrift = 0.015,
  glassBevel: initialGlassBevel = 0.11,
  glassIor: initialGlassIor = 1.5,
  glassRipple: initialGlassRipple = 0.12,
  glassRippleSpeed: initialGlassRippleSpeed = 1,
  glassHighlightAngle: initialGlassHighlightAngle = 127,
  glassHighlightColor: initialGlassHighlightColor = "#ffffff",
  glassRimWidth: initialGlassRimWidth = 1,
  glassShadow: initialGlassShadow = 0.3,
  className,
}: ShaderProps) {
  const [glassTint, setGlassTint] = React.useState(initialGlassTint);
  const [glassWidth, setGlassWidth] = React.useState(initialGlassWidth);
  const [glassHeight, setGlassHeight] = React.useState(initialGlassHeight);
  const [glassRadius, setGlassRadius] = React.useState(initialGlassRadius);
  const [glassX, setGlassX] = React.useState(initialGlassX);
  const [glassY, setGlassY] = React.useState(initialGlassY);
  const [glassDrift, setGlassDrift] = React.useState(initialGlassDrift);
  const [glassBevel, setGlassBevel] = React.useState(initialGlassBevel);
  const [glassIor, setGlassIor] = React.useState(initialGlassIor);
  const [glassRipple, setGlassRipple] = React.useState(initialGlassRipple);
  const [glassRippleSpeed, setGlassRippleSpeed] = React.useState(initialGlassRippleSpeed);
  const [glassHighlightAngle, setGlassHighlightAngle] = React.useState(initialGlassHighlightAngle);
  const [glassHighlightColor, setGlassHighlightColor] = React.useState(initialGlassHighlightColor);
  const [glassRimWidth, setGlassRimWidth] = React.useState(initialGlassRimWidth);
  const [glassShadow, setGlassShadow] = React.useState(initialGlassShadow);
  const [glass, setGlass] = React.useState(initialGlass);
  const [glassRefraction, setGlassRefraction] = React.useState(initialGlassRefraction);
  const [glassScale, setGlassScale] = React.useState(initialGlassScale);
  const [glassAberration, setGlassAberration] = React.useState(initialGlassAberration);
  const [glassHighlight, setGlassHighlight] = React.useState(initialGlassHighlight);
  const [glassFrost, setGlassFrost] = React.useState(initialGlassFrost);
  const [glassTintOpacity, setGlassTintOpacity] = React.useState(initialGlassTintOpacity);
  const [speed, setSpeed] = React.useState(initialSpeed);
  const [scale, setScale] = React.useState(initialScale);
  const [distortion, setDistortion] = React.useState(initialDistortion);
  const [grain, setGrain] = React.useState(initialGrain);
  const [paused, setPaused] = React.useState(initialPaused);
  const [colorA, setColorA] = React.useState(initialColorA);
  const [colorB, setColorB] = React.useState(initialColorB);
  const [colorC, setColorC] = React.useState(initialColorC);
  const [brightness, setBrightness] = React.useState(initialBrightness);
  const [contrast, setContrast] = React.useState(initialContrast);
  const [webglFailed, setWebglFailed] = React.useState(false);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  // Latest values for the render loop, so tuning never restarts WebGL.
  const paramsRef = React.useRef({
    speed,
    scale,
    distortion,
    grain,
    paused,
    colorA,
    colorB,
    colorC,
    brightness,
    contrast,
    glass,
    glassRefraction,
    glassScale,
    glassAberration,
    glassHighlight,
    glassFrost,
    glassTint,
    glassTintOpacity,
    glassWidth,
    glassHeight,
    glassRadius,
    glassX,
    glassY,
    glassDrift,
    glassBevel,
    glassIor,
    glassRipple,
    glassRippleSpeed,
    glassHighlightAngle,
    glassHighlightColor,
    glassRimWidth,
    glassShadow,
  });
  paramsRef.current = {
    speed,
    scale,
    distortion,
    grain,
    paused,
    colorA,
    colorB,
    colorC,
    brightness,
    contrast,
    glass,
    glassRefraction,
    glassScale,
    glassAberration,
    glassHighlight,
    glassFrost,
    glassTint,
    glassTintOpacity,
    glassWidth,
    glassHeight,
    glassRadius,
    glassX,
    glassY,
    glassDrift,
    glassBevel,
    glassIor,
    glassRipple,
    glassRippleSpeed,
    glassHighlightAngle,
    glassHighlightColor,
    glassRimWidth,
    glassShadow,
  };
  const requestFrameRef = React.useRef<() => void>(() => undefined);

  // geneditor-listener-start
  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="Shader-motion"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.speed === "number") setSpeed(p.speed);
      if (typeof p.scale === "number") setScale(p.scale);
      if (typeof p.distortion === "number") setDistortion(p.distortion);
      if (typeof p.grain === "number") setGrain(p.grain);
      if (typeof p.paused === "boolean") setPaused(p.paused);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);

  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="Shader-colors"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.colorA === "string") setColorA(p.colorA);
      if (typeof p.colorB === "string") setColorB(p.colorB);
      if (typeof p.colorC === "string") setColorC(p.colorC);
      if (typeof p.brightness === "number") setBrightness(p.brightness);
      if (typeof p.contrast === "number") setContrast(p.contrast);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);

  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="Shader-glass"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.glass === "boolean") setGlass(p.glass);
      if (typeof p.glassRefraction === "number") setGlassRefraction(p.glassRefraction);
      if (typeof p.glassScale === "number") setGlassScale(p.glassScale);
      if (typeof p.glassAberration === "number") setGlassAberration(p.glassAberration);
      if (typeof p.glassHighlight === "number") setGlassHighlight(p.glassHighlight);
      if (typeof p.glassFrost === "number") setGlassFrost(p.glassFrost);
      if (typeof p.glassTintOpacity === "number") setGlassTintOpacity(p.glassTintOpacity);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);

  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="Shader-glass-shape"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.glassWidth === "number") setGlassWidth(p.glassWidth);
      if (typeof p.glassHeight === "number") setGlassHeight(p.glassHeight);
      if (typeof p.glassRadius === "number") setGlassRadius(p.glassRadius);
      if (typeof p.glassX === "number") setGlassX(p.glassX);
      if (typeof p.glassY === "number") setGlassY(p.glassY);
      if (typeof p.glassDrift === "number") setGlassDrift(p.glassDrift);
      if (typeof p.glassBevel === "number") setGlassBevel(p.glassBevel);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);

  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="Shader-glass-optics"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.glassIor === "number") setGlassIor(p.glassIor);
      if (typeof p.glassRipple === "number") setGlassRipple(p.glassRipple);
      if (typeof p.glassRippleSpeed === "number") setGlassRippleSpeed(p.glassRippleSpeed);
      if (typeof p.glassRimWidth === "number") setGlassRimWidth(p.glassRimWidth);
      if (typeof p.glassShadow === "number") setGlassShadow(p.glassShadow);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);

  React.useEffect(() => {
    const el = document.querySelector('[data-config-id="Shader-glass-light"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.glassHighlightAngle === "number") setGlassHighlightAngle(p.glassHighlightAngle);
      if (typeof p.glassHighlightColor === "string") setGlassHighlightColor(p.glassHighlightColor);
      if (typeof p.glassTint === "string") setGlassTint(p.glassTint);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // Redraw a still frame when values change while not animating.
  React.useEffect(() => {
    requestFrameRef.current();
  }, [
    speed,
    scale,
    distortion,
    grain,
    paused,
    colorA,
    colorB,
    colorC,
    brightness,
    contrast,
    glass,
    glassRefraction,
    glassScale,
    glassAberration,
    glassHighlight,
    glassFrost,
    glassTint,
    glassTintOpacity,
    glassWidth,
    glassHeight,
    glassRadius,
    glassX,
    glassY,
    glassDrift,
    glassBevel,
    glassIor,
    glassRipple,
    glassRippleSpeed,
    glassHighlightAngle,
    glassHighlightColor,
    glassRimWidth,
    glassShadow,
  ]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vertexShader || !fragmentShader || !program) {
      setWebglFailed(true);
      return;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(`Shader program link failed: ${gl.getProgramInfoLog(program)}`);
      setWebglFailed(true);
      return;
    }
    gl.useProgram(program);

    // One oversized triangle covering the viewport.
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const positionLocation = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      time: gl.getUniformLocation(program, "u_time"),
      scale: gl.getUniformLocation(program, "u_scale"),
      distortion: gl.getUniformLocation(program, "u_distortion"),
      colorA: gl.getUniformLocation(program, "u_colorA"),
      colorB: gl.getUniformLocation(program, "u_colorB"),
      colorC: gl.getUniformLocation(program, "u_colorC"),
      brightness: gl.getUniformLocation(program, "u_brightness"),
      contrast: gl.getUniformLocation(program, "u_contrast"),
      grain: gl.getUniformLocation(program, "u_grain"),
      glass: gl.getUniformLocation(program, "u_glass"),
      glassRefraction: gl.getUniformLocation(program, "u_glassRefraction"),
      glassScale: gl.getUniformLocation(program, "u_glassScale"),
      glassAberration: gl.getUniformLocation(program, "u_glassAberration"),
      glassHighlight: gl.getUniformLocation(program, "u_glassHighlight"),
      glassFrost: gl.getUniformLocation(program, "u_glassFrost"),
      glassTint: gl.getUniformLocation(program, "u_glassTint"),
      glassTintOpacity: gl.getUniformLocation(program, "u_glassTintOpacity"),
      glassSize: gl.getUniformLocation(program, "u_glassSize"),
      glassRadius: gl.getUniformLocation(program, "u_glassRadius"),
      glassPosition: gl.getUniformLocation(program, "u_glassPosition"),
      glassDrift: gl.getUniformLocation(program, "u_glassDrift"),
      glassBevel: gl.getUniformLocation(program, "u_glassBevel"),
      glassIor: gl.getUniformLocation(program, "u_glassIor"),
      glassRipple: gl.getUniformLocation(program, "u_glassRipple"),
      glassRippleSpeed: gl.getUniformLocation(program, "u_glassRippleSpeed"),
      glassLightDir: gl.getUniformLocation(program, "u_glassLightDir"),
      glassHighlightColor: gl.getUniformLocation(program, "u_glassHighlightColor"),
      glassRimWidth: gl.getUniformLocation(program, "u_glassRimWidth"),
      glassShadow: gl.getUniformLocation(program, "u_glassShadow"),
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = container.getBoundingClientRect();
      const w = Math.max(1, Math.round(width * dpr));
      const h = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;
    let time = 12; // start mid-flow so the first frame already looks developed
    let lastTimestamp: number | null = null;
    let frameId: number | null = null;

    const draw = () => {
      const p = paramsRef.current;
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, time);
      gl.uniform1f(uniforms.scale, p.scale);
      gl.uniform1f(uniforms.distortion, p.distortion);
      gl.uniform3fv(uniforms.colorA, hexToRgb(p.colorA));
      gl.uniform3fv(uniforms.colorB, hexToRgb(p.colorB));
      gl.uniform3fv(uniforms.colorC, hexToRgb(p.colorC));
      gl.uniform1f(uniforms.brightness, p.brightness);
      gl.uniform1f(uniforms.contrast, p.contrast);
      gl.uniform1f(uniforms.grain, p.grain);
      gl.uniform1f(uniforms.glass, p.glass ? 1 : 0);
      gl.uniform1f(uniforms.glassRefraction, p.glassRefraction);
      gl.uniform1f(uniforms.glassScale, Math.max(0.05, p.glassScale));
      gl.uniform1f(uniforms.glassAberration, p.glassAberration);
      gl.uniform1f(uniforms.glassHighlight, p.glassHighlight);
      gl.uniform1f(uniforms.glassFrost, p.glassFrost);
      gl.uniform3fv(uniforms.glassTint, hexToRgb(p.glassTint));
      gl.uniform1f(uniforms.glassTintOpacity, p.glassTintOpacity);
      gl.uniform2f(uniforms.glassSize, Math.max(0.02, p.glassWidth), Math.max(0.02, p.glassHeight));
      gl.uniform1f(uniforms.glassRadius, Math.min(1, Math.max(0, p.glassRadius)));
      gl.uniform2f(uniforms.glassPosition, p.glassX, p.glassY);
      gl.uniform1f(uniforms.glassDrift, Math.max(0, p.glassDrift));
      gl.uniform1f(uniforms.glassBevel, Math.max(0.005, p.glassBevel));
      gl.uniform1f(uniforms.glassIor, Math.max(1, p.glassIor));
      gl.uniform1f(uniforms.glassRipple, Math.max(0, p.glassRipple));
      gl.uniform1f(uniforms.glassRippleSpeed, p.glassRippleSpeed);
      const lightAngle = (p.glassHighlightAngle * Math.PI) / 180;
      gl.uniform2f(uniforms.glassLightDir, Math.cos(lightAngle), Math.sin(lightAngle));
      gl.uniform3fv(uniforms.glassHighlightColor, hexToRgb(p.glassHighlightColor));
      gl.uniform1f(uniforms.glassRimWidth, Math.max(0.05, p.glassRimWidth));
      gl.uniform1f(uniforms.glassShadow, Math.min(1, Math.max(0, p.glassShadow)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const isAnimating = () => !reducedMotion && !paramsRef.current.paused && paramsRef.current.speed !== 0;

    const tick = (timestamp: number) => {
      frameId = null;
      if (lastTimestamp !== null) {
        time += ((timestamp - lastTimestamp) / 1000) * paramsRef.current.speed;
      }
      lastTimestamp = timestamp;
      draw();
      if (isAnimating()) frameId = requestAnimationFrame(tick);
      else lastTimestamp = null;
    };

    const requestFrame = () => {
      if (frameId !== null) return;
      if (isAnimating()) {
        frameId = requestAnimationFrame(tick);
      } else {
        lastTimestamp = null;
        frameId = requestAnimationFrame(() => {
          frameId = null;
          draw();
        });
      }
    };
    requestFrameRef.current = requestFrame;

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (!isAnimating()) draw();
    });
    resizeObserver.observe(container);

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      requestFrame();
    };
    motionQuery.addEventListener("change", onMotionChange);

    resize();
    requestFrame();

    return () => {
      requestFrameRef.current = () => undefined;
      if (frameId !== null) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-config-id="Shader-motion"
      className={classNames("relative h-full w-full overflow-hidden", className)}
      style={
        webglFailed
          ? { backgroundImage: `linear-gradient(135deg, ${colorA}, ${colorB}, ${colorC})` }
          : undefined
      }>
      <canvas
        ref={canvasRef}
        data-config-id="Shader-colors"
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
        style={{ visibility: webglFailed ? "hidden" : "visible" }}
      />
      <div data-config-id="Shader-glass" aria-hidden="true" className="pointer-events-none absolute inset-0" />
      <div
        data-config-id="Shader-glass-shape"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
      <div
        data-config-id="Shader-glass-optics"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
      <div
        data-config-id="Shader-glass-light"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
    </div>
  );
}

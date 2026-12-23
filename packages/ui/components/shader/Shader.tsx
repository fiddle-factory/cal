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

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
  p *= u_scale;
  float t = u_time * 0.12;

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
  className,
}: ShaderProps) {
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
  });
  paramsRef.current = { speed, scale, distortion, grain, paused, colorA, colorB, colorC, brightness, contrast };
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
  // geneditor-listener-end

  // Redraw a still frame when values change while not animating.
  React.useEffect(() => {
    requestFrameRef.current();
  }, [speed, scale, distortion, grain, paused, colorA, colorB, colorC, brightness, contrast]);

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
    </div>
  );
}

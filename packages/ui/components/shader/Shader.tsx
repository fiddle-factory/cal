"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";

export type ShaderProps = {
  /** Animation speed multiplier. 0 freezes the flow. */
  speed?: number;
  /** Zoom of the noise pattern; higher values give smaller features. */
  noiseScale?: number;
  /** How strongly the pattern warps itself. */
  distortion?: number;
  /** Film grain strength (0–1). */
  grain?: number;
  /** Stops the animation on the current frame. */
  paused?: boolean;
  /** Base colour. */
  color1?: string;
  /** Mid colour. */
  color2?: string;
  /** Highlight colour. */
  color3?: string;
  brightness?: number;
  contrast?: number;
  className?: string;
  style?: CSSProperties;
};

const VERTEX_SOURCE = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SOURCE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_resolution;
uniform float u_time;
uniform float u_noiseScale;
uniform float u_distortion;
uniform float u_grain;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform vec3 u_color3;
uniform float u_brightness;
uniform float u_contrast;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = vec2(uv.x * aspect, uv.y) * u_noiseScale;
  float t = u_time * 0.1;

  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(
    fbm(p + u_distortion * q + vec2(1.7, 9.2) + 0.15 * t),
    fbm(p + u_distortion * q + vec2(8.3, 2.8) - 0.126 * t)
  );
  float n = fbm(p + u_distortion * r);

  vec3 col = mix(u_color1, u_color2, smoothstep(0.25, 0.75, n));
  col = mix(col, u_color3, smoothstep(0.55, 0.95, n * 0.7 + r.y * 0.6));

  col = (col - 0.5) * u_contrast + 0.5;
  col *= u_brightness;

  float g = hash(gl_FragCoord.xy + fract(u_time) * 97.0) - 0.5;
  col += g * u_grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.trim().replace(/^#/, "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const value = Number.parseInt(h.slice(0, 6), 16);
  if (h.length < 6 || Number.isNaN(value)) return [0, 0, 0];
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/**
 * Flowing, domain-warped noise gradient rendered with plain WebGL.
 * Fills its container; position the container yourself.
 */
export function Shader({
  speed = 1,
  noiseScale = 1.6,
  distortion = 2,
  grain = 0.06,
  paused = false,
  color1 = "#0b1033",
  color2 = "#4f46e5",
  color3 = "#f9a8d4",
  brightness = 1,
  contrast = 1,
  className,
  style,
}: ShaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<(() => void) | null>(null);
  const timeRef = useRef(0);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const params = { speed, noiseScale, distortion, grain, color1, color2, color3, brightness, contrast };
  const paramsRef = useRef(params);
  paramsRef.current = params;

  // GL setup, resize handling and teardown.
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) {
      setFallback(true);
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCE);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setFallback(true);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uniforms = {
      resolution: u("u_resolution"),
      time: u("u_time"),
      noiseScale: u("u_noiseScale"),
      distortion: u("u_distortion"),
      grain: u("u_grain"),
      color1: u("u_color1"),
      color2: u("u_color2"),
      color3: u("u_color3"),
      brightness: u("u_brightness"),
      contrast: u("u_contrast"),
    };

    const draw = () => {
      const p = paramsRef.current;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, timeRef.current);
      gl.uniform1f(uniforms.noiseScale, p.noiseScale);
      gl.uniform1f(uniforms.distortion, p.distortion);
      gl.uniform1f(uniforms.grain, p.grain);
      gl.uniform3fv(uniforms.color1, hexToRgb(p.color1));
      gl.uniform3fv(uniforms.color2, hexToRgb(p.color2));
      gl.uniform3fv(uniforms.color3, hexToRgb(p.color3));
      gl.uniform1f(uniforms.brightness, p.brightness);
      gl.uniform1f(uniforms.contrast, p.contrast);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(container.clientWidth * dpr));
      const height = Math.max(1, Math.round(container.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      draw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      drawRef.current = null;
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    drawRef.current = draw;
    resize();
    setReady(true);

    return () => {
      drawRef.current = null;
      setReady(false);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  const animating = ready && !fallback && !paused && !reducedMotion;

  // Animation loop: time only advances while running, so pausing keeps the frame.
  useEffect(() => {
    if (!animating) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      if (last !== null) timeRef.current += ((now - last) / 1000) * paramsRef.current.speed;
      last = now;
      drawRef.current?.();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animating]);

  // When still (paused or reduced motion), redraw one frame whenever a prop changes.
  useEffect(() => {
    if (!animating) drawRef.current?.();
  }, [animating, ready, noiseScale, distortion, grain, color1, color2, color3, brightness, contrast]);

  return (
    <div
      ref={containerRef}
      className={className}
      aria-hidden="true"
      style={{
        position: "relative",
        overflow: "hidden",
        width: "100%",
        height: "100%",
        background: `linear-gradient(135deg, ${color1} 0%, ${color2} 55%, ${color3} 100%)`,
        filter: fallback ? `brightness(${brightness}) contrast(${contrast})` : undefined,
        ...style,
      }}>
      {!fallback && (
        <canvas
          ref={canvasRef}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }}
        />
      )}
    </div>
  );
}

export default Shader;

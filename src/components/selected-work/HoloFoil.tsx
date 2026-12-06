"use client";

/**
 * The HoloCard effect from React Bits (reactbits.dev), changed for our tickets. The original paints a picture
 * of a card; our tickets are live text and links, so this draws only the foil ("shards", cracked ice, with the
 * sparkling silver edge and the light) on a canvas between the ticket's paper and its print. The text stays sharp on top.
 * It also drives the ticket's tilt (--rx, --ry, --lift on the parent). Only the front ticket is ever drawn,
 * and it holds still until a mouse or finger moves over it.
 */
import { useEffect, useRef } from "react";

const VERTEX = `#version 300 es
in vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uSize;     // canvas size in CSS px
uniform float uDpr;
uniform vec2 uTilt;
uniform vec2 uLight;
uniform float uIntensity;
uniform float uFrame;   // silver edge, px
uniform float uRadius;  // px
uniform float uBand;    // height of the orange band, px
uniform float uPitch;   // size of one shard, px
uniform float uGlare;
out vec4 outColor;

const float TAU = 6.28318530718;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
vec2 hash2(vec2 p) { return vec2(hash(p), hash(p + 17.31)); }

vec3 hue(float t) {
  t = abs(fract(t * 0.5) * 2.0 - 1.0);
  vec3 c = mix(vec3(0.1, 0.25, 1.0), vec3(0.0, 0.85, 1.0), smoothstep(0.0, 0.25, t));
  c = mix(c, vec3(0.25, 1.0, 0.2), smoothstep(0.25, 0.45, t));
  c = mix(c, vec3(1.0, 0.92, 0.05), smoothstep(0.45, 0.65, t));
  c = mix(c, vec3(1.0, 0.45, 0.05), smoothstep(0.65, 0.85, t));
  return mix(c, vec3(0.95, 0.12, 0.3), smoothstep(0.85, 1.0, t));
}

struct Foil { float mask; float crack; float angle; float jitter; vec2 facet; };

Foil shards(vec2 px) {
  vec2 g = px / uPitch;
  vec2 base = floor(g);
  float best = 9.0;
  float second = 9.0;
  vec2 id = base;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 cell = base + vec2(float(i), float(j));
      float d = length(cell + 0.08 + hash2(cell) * 0.84 - g);
      if (d < best) {
        second = best;
        best = d;
        id = cell;
      } else if (d < second) {
        second = d;
      }
    }
  }
  float crack = smoothstep(0.015, 0.07, second - best);
  float shine = 0.25 + 0.75 * pow(hash(id + 7.7), 2.0);
  return Foil((0.2 + 0.8 * crack) * shine, crack, hash(id + 3.17) * TAU, hash(id + 11.73), (hash2(id + 5.0) - 0.5) * 0.5);
}

vec3 sparkles(vec2 px, vec3 halfway, vec2 sweep, float awake) {
  vec2 g = px / 5.0;
  vec2 cell = floor(g);
  vec2 d = fract(g) - 0.5 - (hash2(cell) - 0.5) * 0.36;
  float spin = hash(cell + 3.0) * TAU;
  d = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * d;
  vec2 a = abs(d);
  float hexagon = max(a.x * 0.866 + a.y * 0.5, a.y);
  float size = mix(0.22, 0.38, hash(cell + 2.0));
  float piece = smoothstep(size, size - 0.07, hexagon) * step(0.42, hash(cell + 4.0));
  vec3 facet = normalize(vec3((hash2(cell + 6.0) - 0.5) * 0.9, 1.0));
  float flash = pow(max(dot(facet, halfway), 0.0), 6.0);
  vec3 tint = hue(dot(sweep, vec2(cos(spin), sin(spin))) * 1.2 + dot(sweep, vec2(0.8, 0.6)) * 0.8 + hash(cell + 8.0) * 0.5);
  return piece * tint * (0.3 + 1.6 * flash) * awake;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, 0.0) / uDpr;
  px.y = uSize.y - gl_FragCoord.y / uDpr;
  vec2 center = uSize * 0.5;
  vec2 q = abs(px - center) - center + uRadius;
  float outside = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float pixel = 1.0 / uDpr;
  float alpha = clamp(0.5 - outside / pixel, 0.0, 1.0);
  if (alpha <= 0.0) { outColor = vec4(0.0); return; }

  // the printed ticket: orange band over white paper with its faint dots (linear colour)
  float dots = 1.0 - smoothstep(0.7, 1.2, length(mod(px, 10.0) - 1.0));
  vec3 art = mix(vec3(1.0), vec3(0.83), dots);
  art = mix(vec3(0.9047, 0.0823, 0.0130), art, step(uBand, px.y));

  float span = max(uSize.x, uSize.y);
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(uTilt.x), sin(uTilt.x), 0.0, -sin(uTilt.x), cos(uTilt.x));
  mat3 ry = mat3(cos(uTilt.y), 0.0, -sin(uTilt.y), 0.0, 1.0, 0.0, sin(uTilt.y), 0.0, cos(uTilt.y));
  mat3 turn = rx * ry;
  vec3 world = turn * vec3((px - center) / span, 0.0);
  vec3 view = normalize(transpose(turn) * (vec3(0.0, 0.0, 2.4) - world));
  vec3 lamp = vec3((uLight - 0.5) * 1.1 * uSize / span, 0.9);
  vec3 light = normalize(transpose(turn) * (lamp - world));
  vec3 halfway = normalize(light + view);
  vec2 sweep = light.xy + view.xy;
  float sheen = pow(max(halfway.z, 0.0), 10.0);
  float edge = 1.0 - smoothstep(uFrame - pixel, uFrame + pixel, -outside);

  Foil f = shards(px);
  float phase = dot(sweep, vec2(cos(f.angle), sin(f.angle))) * 0.9 + dot(sweep, vec2(0.8, 0.6)) * 0.9 + f.jitter * 0.6;
  float glint = pow(max(dot(normalize(vec3(f.facet, 1.0)), halfway), 0.0), 24.0);
  float tilted = smoothstep(0.02, 0.21, length(sin(uTilt)));
  float strength = uIntensity * f.mask * (1.0 - edge) * mix(0.45, 1.0, tilted);
  float lit = 0.25 + 0.75 * smoothstep(0.3, 0.95, 0.5 + 0.5 * cos(phase * TAU * 0.5 + 1.3));
  // The original adds the foil's light to the print, which cannot show on white. So the white paper is
  // tinted with the foil colour instead, and the orange band keeps the original blend.
  vec3 tint = hue(phase);
  // Every shard keeps some colour there, or the cracks between them would not read.
  float cover = uIntensity * (0.45 + 0.55 * sqrt(f.mask)) * f.crack * (0.45 + 0.55 * lit) * (1.0 - edge) * mix(0.55, 1.0, tilted);
  vec3 paper = mix(art, mix(tint, vec3(1.0), 0.12), clamp(0.72 * cover, 0.0, 1.0));
  vec3 foil = tint * (1.15 + 0.3 * sheen) + vec3(glint * 1.2);
  vec3 ribbon = 1.0 - (1.0 - art) * (1.0 - clamp(foil * 0.5 * lit * strength, 0.0, 1.0));
  vec3 color = mix(ribbon, paper, step(uBand, px.y));
  color += vec3(sheen * 0.07 + pow(max(halfway.z, 0.0), 80.0) * 0.3) * uGlare * mix(1.0, 0.4, step(uBand, px.y));

  vec3 silver = vec3(0.50, 0.53, 0.58) * (0.75 + 0.5 * sheen) + sparkles(px, halfway, sweep, mix(0.55, 1.0, tilted)) * 0.8;
  color = mix(color, silver, edge);
  color = pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(color * alpha, alpha);
}
`;

const UNIFORMS = ["uSize", "uDpr", "uTilt", "uLight", "uIntensity", "uFrame", "uRadius", "uBand", "uPitch", "uGlare"] as const;
/** Largest tilt of the ticket in degrees; the shader is told a larger one so the foil still catches the light. */
const TILT_X = 6;
const TILT_Y = 7;
const FOIL_TILT = 14;
const LIFT = 1.015;

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.bindAttribLocation(program, 0, "position");
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  gl.deleteProgram(program);
  return null;
}

export default function HoloFoil({ active, className }: { active: boolean; className: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const paper = canvas?.parentElement;
    const pass = paper?.parentElement;
    if (!active || !canvas || !paper || !pass) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
    const program = gl ? createProgram(gl) : null;
    const buffer = gl && program ? gl.createBuffer() : null;
    const at: Partial<Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>> = {};
    if (gl && program) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      for (const name of UNIFORMS) at[name] = gl.getUniformLocation(program, name);
    }

    // each spring is [value, velocity]; tilt runs from -1 to 1
    const tiltX = [0, 0];
    const tiltY = [0, 0];
    const lightX = [0.36, 0];
    const lightY = [0.26, 0];
    const lift = [1, 0];
    const pointer = { x: 0.5, y: 0.5, inside: false };
    let raf = 0;
    let last = 0;
    let visible = false;
    let calm = 0;
    let dpr = 1;
    let w = 1;
    let h = 1;
    let band = 46;

    const draw = () => {
      if (!gl || !program) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.uniform2f(at.uSize!, w, h);
      gl.uniform1f(at.uDpr!, dpr);
      const deg = Math.PI / 180;
      gl.uniform2f(at.uTilt!, tiltX[0] * FOIL_TILT * deg, tiltY[0] * FOIL_TILT * deg);
      gl.uniform2f(at.uLight!, lightX[0], lightY[0]);
      gl.uniform1f(at.uIntensity!, 0.7);
      gl.uniform1f(at.uFrame!, 5);
      gl.uniform1f(at.uRadius!, 16);
      gl.uniform1f(at.uBand!, band);
      gl.uniform1f(at.uPitch!, 34);
      gl.uniform1f(at.uGlare!, 0.35);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.on = "";
    };

    const spring = (s: number[], target: number, stiffness: number, damping: number, dt: number) => {
      s[1] += ((target - s[0]) * stiffness - s[1] * damping) * dt;
      s[0] += s[1] * dt;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(1 / 30, Math.max(1 / 240, (now - last) / 1000));
      last = now;
      const goal = pointer.inside
        ? { x: (0.5 - pointer.y) * 2, y: (pointer.x - 0.5) * 2, lx: pointer.x, ly: pointer.y, lift: LIFT }
        : gyro
          ? { x: gyro.x, y: gyro.y, lx: 0.5 + gyro.y * 0.4, ly: 0.5 - gyro.x * 0.4, lift: LIFT }
          : { x: 0, y: 0, lx: 0.36, ly: 0.26, lift: 1 };
      for (let i = 0; i < 4; i++) {
        spring(tiltX, goal.x, 150, 16, dt / 4);
        spring(tiltY, goal.y, 150, 16, dt / 4);
        spring(lightX, goal.lx, 220, 30, dt / 4);
        spring(lightY, goal.ly, 220, 30, dt / 4);
        spring(lift, goal.lift, 320, 30, dt / 4);
      }
      paper.style.setProperty("--rx", `${(tiltX[0] * TILT_X).toFixed(2)}deg`);
      paper.style.setProperty("--ry", `${(tiltY[0] * TILT_Y).toFixed(2)}deg`);
      paper.style.setProperty("--lift", lift[0].toFixed(4));
      draw();
      const motion = Math.abs(tiltX[1]) + Math.abs(tiltY[1]) + Math.abs(lightX[1]) + Math.abs(lightY[1]) + Math.abs(lift[1]) * 20;
      calm = motion > 0.002 ? 0 : calm + dt;
      if (visible && calm < 0.3) raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (raf || !visible || reduce) return;
      calm = 0;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, canvas.clientWidth);
      h = Math.max(1, canvas.clientHeight);
      band = parseFloat(getComputedStyle(paper).gridTemplateRows) || 46;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      draw();
      wake();
    };

    // The pass itself does not tilt, so its box is steady to measure against.
    const track = (e: PointerEvent) => {
      const rect = pass.getBoundingClientRect();
      pointer.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      pointer.y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      pointer.inside = true;
      wake();
    };
    const leave = () => {
      pointer.inside = false;
      wake();
    };
    /* Phones (owner, 2026-12-06): the front ticket tilts as the phone tilts, and the foil catches the light.
       Touch-only devices; the rest position follows how the phone is held, so only the change in tilt shows.
       iOS asks for motion access once, on the first tap on a ticket. */
    let gyro: { x: number; y: number } | null = null;
    let rest: { b: number; g: number } | null = null;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const orient = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      if (!rest) rest = { b: e.beta, g: e.gamma };
      rest.b += (e.beta - rest.b) * 0.015;
      rest.g += (e.gamma - rest.g) * 0.015;
      gyro = { x: clamp((e.beta - rest.b) / 16), y: clamp((e.gamma - rest.g) / 16) };
      wake();
    };
    type OrientationWithPermission = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> };
    const Orientation = (typeof DeviceOrientationEvent !== "undefined" ? DeviceOrientationEvent : null) as OrientationWithPermission | null;
    const useGyro = !reduce && !!Orientation && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const ask = () => {
      Orientation?.requestPermission?.()
        .then((r) => r === "granted" && window.addEventListener("deviceorientation", orient))
        .catch(() => {});
    };
    if (useGyro) {
      // Android fires events straight away; iOS only after permission (the same listener is not added twice).
      window.addEventListener("deviceorientation", orient);
      if (Orientation?.requestPermission) pass.addEventListener("touchend", ask, { once: true });
    }

    pass.addEventListener("pointermove", track, { passive: true });
    pass.addEventListener("pointerleave", leave, { passive: true });
    pass.addEventListener("pointercancel", leave, { passive: true });
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    visibility.observe(pass);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("deviceorientation", orient);
      pass.removeEventListener("touchend", ask);
      pass.removeEventListener("pointermove", track);
      pass.removeEventListener("pointerleave", leave);
      pass.removeEventListener("pointercancel", leave);
      resizeObserver.disconnect();
      visibility.disconnect();
      delete canvas.dataset.on;
      for (const name of ["--rx", "--ry", "--lift"]) paper.style.removeProperty(name);
      if (gl) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      }
    };
  }, [active]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}

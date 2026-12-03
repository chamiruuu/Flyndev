"use client";

import { useEffect, useRef, type RefObject } from "react";
import { Mesh, Program, Renderer, RenderTarget, Texture, Triangle } from "ogl";

/**
 * React Bits "DitherVeil" (owner's pick, 2026-12-03), adapted for the live hero globe.
 *
 * The original veils a photo on an opaque ink box. Here the source is the globe's own 2D canvas, copied
 * every frame, and the result is transparent: the globe's shading, glow and arcs become 1-bit stipple
 * (ink, with orange kept orange), and a soft trail around the pointer shows the normal globe. A click sends
 * a ring outward. The source canvas stays in place, invisible, so drag and hover still work on it.
 * If WebGL2 is not available nothing changes and the normal globe shows.
 */
type Props = {
  source: RefObject<HTMLCanvasElement | null>;
  /** element that receives pointer events (the globe box) */
  host: RefObject<HTMLElement | null>;
  pixelSize?: number;
  revealRadius?: number;
  softness?: number;
  /** seconds the revealed trail takes to dither back */
  linger?: number;
  ink?: string;
  accent?: string;
};

const MASK_SCALE = 0.5;
const MAX_BURSTS = 4;
const BURST_SECONDS = 1.2;
const HOLD = 1.6;

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const vertex = /* glsl */ `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }
`;

// the trail of the pointer, faded a little every frame (from DitherVeil)
const maskFragment = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D tPrev;
uniform vec2 uSize;
uniform vec2 uFrom;
uniform vec2 uTo;
uniform float uRadius;
uniform float uSoftness;
uniform float uStrength;
uniform float uFade;
in vec2 vUv;
out vec4 fragColor;
float stroke(vec2 p, vec2 a, vec2 b) {
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 0.0001), 0.0, 1.0);
  return length(p - a - ab * h);
}
void main() {
  vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
  float trail = max(texture(tPrev, vUv).r - uFade, 0.0);
  float band = max(uRadius * uSoftness, 1.0) * ${HOLD.toFixed(2)};
  trail = max(trail, clamp((uRadius - stroke(p, uFrom, uTo)) / band, 0.0, 1.0) * uStrength);
  fragColor = vec4(trail, 0.0, 0.0, 1.0);
}
`;

const viewFragment = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D tSrc;
uniform sampler2D tMask;
uniform vec2 uResolution;
uniform vec2 uSize;
uniform float uCell;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform vec4 uBursts[${MAX_BURSTS}];
uniform float uBurstWidth;
in vec2 vUv;
out vec4 fragColor;

float bayer(vec2 cell) {
  ivec2 p = ivec2(mod(cell, 8.0));
  int v = p.x ^ p.y;
  int m = ((v & 1) << 5) | ((p.y & 1) << 4) | ((v & 2) << 2) | ((p.y & 2) << 1) | ((v & 4) >> 1) | ((p.y & 4) >> 2);
  return (float(m) + 0.5) / 64.0;
}

float shockwave(vec2 p) {
  float value = 0.0;
  for (int i = 0; i < ${MAX_BURSTS}; i++) {
    vec4 b = uBursts[i];
    if (b.w <= 0.0) continue;
    float off = distance(p, b.xy) - b.z;
    float edge = off > 0.0 ? off / (uBurstWidth * 0.35) : -off / uBurstWidth;
    value = max(value, clamp(1.0 - edge, 0.0, 1.0) * b.w);
  }
  return value;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  vec2 cell = floor(px / uCell);
  vec2 c0 = cell * uCell;
  // four taps per cell, so thin arcs are not lost between samples
  vec4 acc = vec4(0.0);
  float hit = 0.0;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
    vec2 q = c0 + (vec2(float(i), float(j)) + 0.5) * uCell * 0.5;
    vec4 s = texture(tSrc, vec2(q.x / uResolution.x, 1.0 - q.y / uResolution.y));
    acc += vec4(s.rgb * s.a, s.a);
    hit = max(hit, s.a);
  }
  acc *= 0.25;
  vec3 col = acc.a > 0.0 ? acc.rgb / acc.a : vec3(0.0);
  float a = mix(acc.a, hit, 0.5);
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float warm = clamp((col.r - col.b) * 1.6, 0.0, 1.0);   // the orange arcs and pins
  float dark = a * (1.0 - lum) * 1.15;                   // ink: land dots, glow, hub
  float t = bayer(cell);
  vec4 dithered = vec4(0.0);
  if (a * warm > t * 0.85) dithered = vec4(uAccent, 1.0);
  else if (dark > t) dithered = vec4(uInk, 1.0);

  // the full globe as drawn, at this exact pixel
  vec4 raw = texture(tSrc, vec2(px.x / uResolution.x, 1.0 - px.y / uResolution.y));

  vec2 cellUv = (cell + 0.5) * uCell / uResolution;
  vec2 point = cellUv * uSize;
  float mask = max(clamp(texture(tMask, vec2(cellUv.x, 1.0 - cellUv.y)).r * ${HOLD.toFixed(2)}, 0.0, 1.0), shockwave(point));
  float order = bayer(cell.yx);
  vec4 outc = mix(dithered, raw, step(order, mask));
  fragColor = vec4(outc.rgb * outc.a, outc.a);
}
`;

export default function GlobeVeil({
  source,
  host,
  pixelSize = 2,
  revealRadius = 120,
  softness = 0.6,
  linger = 1,
  ink = "#141414",
  accent = "#f4511e",
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = wrap.current;
    const src = source.current;
    const el = host.current;
    if (!box || !src || !el) return undefined;

    let renderer: Renderer;
    try {
      renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 2), alpha: true, premultipliedAlpha: true, antialias: false, webgl: 2 });
    } catch {
      return undefined;
    }
    const gl = renderer.gl;
    if (!renderer.isWebgl2) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return undefined;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.className = "rg__veil";
    canvas.setAttribute("aria-hidden", "true");
    box.appendChild(canvas);
    gl.clearColor(0, 0, 0, 0);

    const floatMask = !!renderer.getExtension("EXT_color_buffer_float");
    const geometry = new Triangle(gl);
    const srcTex = new Texture(gl, { generateMipmaps: false, minFilter: gl.LINEAR, magFilter: gl.LINEAR, premultiplyAlpha: false });

    const createMask = (w: number, h: number) =>
      new RenderTarget(gl, {
        width: w,
        height: h,
        depth: false,
        type: floatMask ? (gl as unknown as WebGL2RenderingContext).HALF_FLOAT : gl.UNSIGNED_BYTE,
        internalFormat: floatMask ? (gl as WebGL2RenderingContext).RGBA16F : gl.RGBA,
        minFilter: gl.LINEAR,
        magFilter: gl.LINEAR,
      });
    const dropMask = (t: RenderTarget) => {
      gl.deleteFramebuffer(t.buffer);
      gl.deleteTexture(t.texture.texture);
    };
    let masks = [createMask(2, 2), createMask(2, 2)];

    const maskU = {
      tPrev: { value: masks[0].texture },
      uSize: { value: [1, 1] },
      uFrom: { value: [0, 0] },
      uTo: { value: [0, 0] },
      uRadius: { value: revealRadius },
      uSoftness: { value: softness },
      uStrength: { value: 0 },
      uFade: { value: 1 },
    };
    const viewU = {
      tSrc: { value: srcTex },
      tMask: { value: masks[0].texture },
      uResolution: { value: [1, 1] },
      uSize: { value: [1, 1] },
      uCell: { value: 2 },
      uInk: { value: rgb(ink) },
      uAccent: { value: rgb(accent) },
      uBursts: { value: new Array(MAX_BURSTS * 4).fill(0) as number[] },
      uBurstWidth: { value: Math.max(60, revealRadius * 0.9) },
    };
    const program = (fragment: string, uniforms: Record<string, { value: unknown }>) =>
      new Program(gl, { vertex, fragment, uniforms, depthTest: false, depthWrite: false, transparent: false });
    const maskMesh = new Mesh(gl, { geometry, program: program(maskFragment, maskU) });
    const viewMesh = new Mesh(gl, { geometry, program: program(viewFragment, viewU) });

    let w = 1;
    let h = 1;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let trailUntil = 0;
    let presence = 0;
    const pointer = { x: 0, y: 0, inside: false, fresh: true };
    const brush = { x: 0, y: 0, px: 0, py: 0 };
    const bursts: { x: number; y: number; start: number }[] = [];

    const layout = () => {
      w = Math.max(1, src.clientWidth);
      h = Math.max(1, src.clientHeight);
      renderer.setSize(w, h);
      viewU.uResolution.value = [canvas.width, canvas.height];
      viewU.uSize.value = [w, h];
      maskU.uSize.value = [w, h];
      viewU.uCell.value = Math.max(1, Math.round(pixelSize * renderer.dpr));
      const mw = Math.max(2, Math.round(w * MASK_SCALE));
      const mh = Math.max(2, Math.round(h * MASK_SCALE));
      if (mw !== masks[0].width || mh !== masks[0].height) {
        const prev = masks;
        masks = [createMask(mw, mh), createMask(mw, mh)];
        prev.forEach(dropMask);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      presence += ((pointer.inside ? 1 : 0) - presence) * (1 - Math.exp(-dt / 0.16));
      if (pointer.fresh) {
        brush.x = brush.px = pointer.x;
        brush.y = brush.py = pointer.y;
        pointer.fresh = false;
      } else {
        const follow = 1 - Math.exp(-dt / 0.035);
        brush.x += (pointer.x - brush.x) * follow;
        brush.y += (pointer.y - brush.y) * follow;
      }
      if (presence > 0.002) trailUntil = now + linger * 1000 + 150;

      const data = viewU.uBursts.value;
      data.fill(0);
      for (let i = bursts.length - 1; i >= 0; i--) if ((now - bursts[i].start) / 1000 >= BURST_SECONDS) bursts.splice(i, 1);
      bursts.forEach((b, i) => {
        const k = Math.max(0, (now - b.start) / 1000 / BURST_SECONDS);
        const reach = Math.hypot(Math.max(b.x, w - b.x), Math.max(b.y, h - b.y)) + viewU.uBurstWidth.value;
        data[i * 4] = b.x;
        data[i * 4 + 1] = b.y;
        data[i * 4 + 2] = reach * Math.sin((k * Math.PI) / 2);
        data[i * 4 + 3] = 1 - k * k * k;
      });

      maskU.tPrev.value = masks[0].texture;
      maskU.uFrom.value = [brush.px, brush.py];
      maskU.uTo.value = [brush.x, brush.y];
      maskU.uRadius.value = revealRadius * (0.45 + 0.55 * presence);
      maskU.uStrength.value = presence;
      maskU.uFade.value = Math.max(linger > 0 ? dt / linger : 1, floatMask ? 0 : 1.5 / 255);
      renderer.render({ scene: maskMesh, target: masks[1] });
      masks.reverse();
      brush.px = brush.x;
      brush.py = brush.y;

      // copy the globe as it is right now
      if (src.width > 0 && src.height > 0) {
        srcTex.image = src;
        srcTex.needsUpdate = true;
      }
      viewU.tMask.value = masks[0].texture;
      renderer.render({ scene: viewMesh });
      // the globe hides itself once the veil is drawing
      if (src.style.opacity !== "0") src.style.opacity = "0";

      // the globe spins on its own, so keep copying it; with reduced motion only while something moves
      const busy = !reduced || pointer.inside || presence > 0.002 || bursts.length > 0 || now < trailUntil;
      if (busy && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const locate = (e: PointerEvent) => {
      const r = src.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const onMove = (e: PointerEvent) => {
      locate(e);
      if (!pointer.inside) {
        pointer.inside = true;
        pointer.fresh = true;
      }
      wake();
    };
    const onLeave = () => {
      pointer.inside = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      if (e.pointerType === "mouse" && e.button !== 0) return;
      bursts.push({ x: pointer.x, y: pointer.y, start: performance.now() });
      if (bursts.length > MAX_BURSTS) bursts.shift();
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onDown, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    el.addEventListener("pointercancel", onLeave, { passive: true });
    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });
    ro.observe(src);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", wake);
    layout();
    wake();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", wake);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointercancel", onLeave);
      src.style.opacity = "";
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [source, host, pixelSize, revealRadius, softness, linger, ink, accent]);

  return <div ref={wrap} className="rg__veilbox" aria-hidden="true" />;
}

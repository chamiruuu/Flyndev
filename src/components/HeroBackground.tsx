"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Two candidate backgrounds for the hero, shown for the owner to choose from:
 *  - "contrails": thin pale trails drift across the sky, each led by a small orange plane, and fade out.
 *  - "grid": a faint dotted approach chart that bends gently away from the mouse (or a slow glide when idle).
 * Pick one with ?bg=contrails or ?bg=grid in the address. Draws only while the hero is on screen; still
 * with reduced motion.
 */
export type HeroBg = "contrails" | "grid";

const INK = "20, 20, 20";
const ORANGE = "244, 81, 30";

export default function HeroBackground() {
  const [kind, setKind] = useState<HeroBg | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const read = () => {
      const v = new URLSearchParams(window.location.search).get("bg");
      setKind(v === "contrails" || v === "grid" ? v : null);
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = canvas?.parentElement;
    const ctx = canvas?.getContext("2d");
    if (!kind || !canvas || !area || !ctx) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 1;
    let h = 1;
    let dpr = 1;
    let raf = 0;
    let visible = false;
    let last = performance.now();
    let clock = reduce ? 9 : 0;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = area.clientWidth;
      h = area.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    /* ---------- contrails ---------- */
    type Trail = { ax: number; ay: number; cx: number; cy: number; bx: number; by: number; start: number; dur: number };
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const makeTrail = (start: number): Trail => {
      // enter on one side, leave on the other, with a gentle curve
      const leftToRight = Math.random() < 0.6;
      const y0 = rand(0.05, 0.95) * h;
      const y1 = Math.min(h * 1.1, Math.max(-h * 0.1, y0 + rand(-0.45, 0.25) * h));
      const ax = leftToRight ? -60 : w + 60;
      const bx = leftToRight ? w + 60 : -60;
      return { ax, ay: y0, bx, by: y1, cx: (ax + bx) / 2 + rand(-0.15, 0.15) * w, cy: (y0 + y1) / 2 + rand(-0.2, 0.2) * h, start, dur: rand(16, 26) };
    };
    const at = (t: Trail, u: number) => {
      const v = 1 - u;
      return [v * v * t.ax + 2 * v * u * t.cx + u * u * t.bx, v * v * t.ay + 2 * v * u * t.cy + u * u * t.by];
    };
    const trails: Trail[] = [];
    const TRAILS = 4;
    const LENGTH = 0.55; // how much of the path stays visible behind the plane

    const drawContrails = () => {
      while (trails.length < TRAILS) trails.push(makeTrail(clock - trails.length * 6.5 - (reduce ? 4 : 0)));
      for (let i = 0; i < trails.length; i++) {
        const t = trails[i];
        const head = (clock - t.start) / t.dur;
        if (head > 1 + LENGTH) trails[i] = makeTrail(clock + rand(0, 3));
        if (head <= 0) continue;
        const STEPS = 60;
        for (let k = 0; k < STEPS; k++) {
          const u0 = head - LENGTH * (k / STEPS);
          const u1 = head - LENGTH * ((k + 1) / STEPS);
          if (u0 < 0 || u1 > 1) continue;
          const age = k / STEPS; // 0 at the plane, 1 at the tail
          const [x0, y0] = at(t, Math.min(1, u0));
          const [x1, y1] = at(t, Math.max(0, u1));
          ctx.strokeStyle = `rgba(${INK}, ${(0.26 * (1 - age) ** 1.6).toFixed(3)})`;
          ctx.lineWidth = 1 + age * 5; // the trail spreads as it ages
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        if (head < 1) {
          const [x, y] = at(t, head);
          const [px, py] = at(t, Math.max(0, head - 0.002));
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.atan2(y - py, x - px));
          ctx.fillStyle = `rgb(${ORANGE})`;
          // a tiny plane seen from above
          ctx.beginPath();
          ctx.moveTo(5, 0);
          ctx.lineTo(-4, -4);
          ctx.lineTo(-2, 0);
          ctx.lineTo(-4, 4);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    };

    /* ---------- approach grid ---------- */
    const GAP = 26;
    const REACH = 170;
    const lens = { x: -9999, y: -9999, tx: -9999, ty: -9999, on: 0, target: 0 };
    const drawGrid = (dt: number) => {
      if (lens.target === 0 && !reduce) {
        // idle: the bend glides slowly along a wide figure-eight
        lens.tx = w * (0.5 + 0.38 * Math.sin(clock * 0.18));
        lens.ty = h * (0.5 + 0.3 * Math.sin(clock * 0.36));
      }
      const k = 1 - Math.exp(-dt / 0.12);
      if (lens.x < -9000) {
        lens.x = lens.tx;
        lens.y = lens.ty;
      }
      lens.x += (lens.tx - lens.x) * k;
      lens.y += (lens.ty - lens.y) * k;
      lens.on += ((reduce ? 0 : 1) - lens.on) * k;
      const ox = ((w % GAP) + GAP) / 2;
      const oy = ((h % GAP) + GAP) / 2;
      for (let y = oy; y < h; y += GAP) {
        for (let x = ox; x < w; x += GAP) {
          const dx = x - lens.x;
          const dy = y - lens.y;
          const d = Math.hypot(dx, dy);
          const f = d < REACH ? (1 - d / REACH) ** 2 * lens.on : 0;
          // dots are pushed outward a little, like a chart bending under a lens
          const px = x + (d > 0 ? (dx / d) * f * 14 : 0);
          const py = y + (d > 0 ? (dy / d) * f * 14 : 0);
          const r = 0.9 + f * 1.1;
          ctx.fillStyle = f > 0.25 ? `rgba(${ORANGE}, ${(0.2 + f * 0.5).toFixed(3)})` : `rgba(${INK}, ${(0.11 + f * 0.2).toFixed(3)})`;
          ctx.fillRect(px - r, py - r, r * 2, r * 2);
        }
      }
      // the approach centreline: faint dashes through the bend, like a runway heading
      ctx.strokeStyle = `rgba(${ORANGE}, ${(0.22 * lens.on).toFixed(3)})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(lens.x - REACH * 0.8, lens.y);
      ctx.lineTo(lens.x + REACH * 0.8, lens.y);
      ctx.moveTo(lens.x, lens.y - REACH * 0.8);
      ctx.lineTo(lens.x, lens.y + REACH * 0.8);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) clock += dt;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (kind === "contrails") drawContrails();
      else drawGrid(dt);
      if (visible && !reduce) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = area.getBoundingClientRect();
      lens.tx = e.clientX - r.left;
      lens.ty = e.clientY - r.top;
      lens.target = 1;
    };
    const onLeave = () => {
      lens.target = 0;
    };
    area.addEventListener("pointermove", onMove, { passive: true });
    area.addEventListener("pointerleave", onLeave, { passive: true });
    const ro = new ResizeObserver(() => {
      size();
      trails.length = 0;
      if (reduce) frame(performance.now());
    });
    ro.observe(area);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (reduce && visible) frame(performance.now());
      else wake();
    });
    io.observe(area);
    size();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [kind]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}

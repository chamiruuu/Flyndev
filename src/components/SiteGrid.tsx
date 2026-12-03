"use client";

import { useEffect, useRef } from "react";

/**
 * The owner's pick for the site background (2026-12-03): a faint dotted approach chart behind every page.
 * Near the mouse the dots bend outward and turn orange, with a dashed crosshair; with no mouse the bend
 * glides slowly in a figure-eight. The dots scroll with the page.
 *
 * Layering: this canvas is fixed at z-index -1, so all page content (text, cards, tickets) paints over it.
 * Grey section bands use `.band`, which paints its grey at z-index -2, under the grid. The globe is
 * mostly see-through, so the grid leaves a clear disc behind it (any `.rg` element) and the globe reads
 * as in front. Still with reduced motion.
 */
const INK = "20, 20, 20";
const ORANGE = "244, 81, 30";
const GAP = 26;
const REACH = 170;

export default function SiteGrid() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 1;
    let h = 1;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();
    let clock = 0;
    const lens = { x: NaN, y: NaN, tx: 0, ty: 0, on: 0, mouse: false };

    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };

    // discs the grid stays out of, so see-through things in front (the globe) read as in front
    const shields = () => {
      const out: { x: number; y: number; r: number }[] = [];
      document.querySelectorAll<HTMLElement>(".rg").forEach((el) => {
        const b = el.getBoundingClientRect();
        if (b.bottom < -200 || b.top > h + 200) return;
        out.push({ x: b.left + b.width / 2, y: b.top + b.height / 2, r: Math.min(el.clientWidth, el.clientHeight) * 0.4 + 18 });
      });
      return out;
    };

    const draw = (dt: number) => {
      if (!lens.mouse && !reduce) {
        lens.tx = w * (0.5 + 0.38 * Math.sin(clock * 0.18));
        lens.ty = h * (0.5 + 0.3 * Math.sin(clock * 0.36));
      }
      if (Number.isNaN(lens.x)) {
        lens.x = lens.tx;
        lens.y = lens.ty;
      }
      const k = reduce ? 1 : 1 - Math.exp(-dt / 0.12);
      lens.x += (lens.tx - lens.x) * k;
      lens.y += (lens.ty - lens.y) * k;
      lens.on += ((reduce ? 0 : 1) - lens.on) * k;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const discs = shields();
      const ox = ((w % GAP) + GAP) / 2;
      const oy = -(window.scrollY % GAP) + GAP / 2; // the dots travel with the page
      for (let y = oy; y < h + GAP; y += GAP) {
        for (let x = ox; x < w; x += GAP) {
          let fade = 1;
          for (const s of discs) {
            const d = Math.hypot(x - s.x, y - s.y);
            if (d < s.r) fade = Math.min(fade, Math.max(0, (d - s.r + 40) / 40));
          }
          if (fade <= 0) continue;
          const dx = x - lens.x;
          const dy = y - lens.y;
          const d = Math.hypot(dx, dy);
          const f = d < REACH ? (1 - d / REACH) ** 2 * lens.on : 0;
          const px = x + (d > 0 ? (dx / d) * f * 14 : 0);
          const py = y + (d > 0 ? (dy / d) * f * 14 : 0);
          const r = 0.9 + f * 1.1;
          ctx.fillStyle =
            f > 0.25 ? `rgba(${ORANGE}, ${((0.2 + f * 0.5) * fade).toFixed(3)})` : `rgba(${INK}, ${((0.11 + f * 0.2) * fade).toFixed(3)})`;
          ctx.fillRect(px - r, py - r, r * 2, r * 2);
        }
      }
      if (lens.on > 0.01) {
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
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!reduce) clock += dt;
      draw(dt);
      if (!reduce && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lens.tx = e.clientX;
      lens.ty = e.clientY;
      lens.mouse = true;
    };
    const onLeave = () => {
      lens.mouse = false;
    };
    const onResize = () => {
      size();
      kick();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", kick, { passive: true });
    document.addEventListener("visibilitychange", kick);
    size();
    kick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", kick);
      document.removeEventListener("visibilitychange", kick);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" style={{ zIndex: -1 }} />;
}

"use client";

import { useEffect, useRef, useState } from "react";
import { isLand, rotate, toVec } from "@/components/ui/route-globe-utils/globe";
import { HQ, getVisitor, type Visitor } from "@/lib/visitor";
import { LOADED_EVENT } from "@/lib/preloader";

/**
 * The loading screen (owner pick 2026-12-05, then "make it crazy"): one continuous flight in four acts.
 *  1. Burst: thousands of land dots fly in from everywhere and lock into a flat world map, sweeping west to east.
 *  2. Flight: a plane leaves Colombo for the visitor's own city (a figure-of-eight for Colombo visitors,
 *     Singapore if the lookup is slow), bending and darkening the dots it passes and leaving an orange contrail.
 *     The count bottom right runs 0-100 with real loading (fonts + window load).
 *  3. Touchdown: a shockwave rolls out from the destination across the whole map.
 *  4. Wrap: the flat map curls up into a sphere that lands exactly on the hero globe, while the paper
 *     fades, so the loader hands over to the real globe in one move.
 *
 * Once per browser session; about 6 s in all when the page is already loaded (owner: v2 was too fast). The inline script in the root
 * layout adds `pre` to <html> before paint; without it (JS off, reduced motion, already seen) CSS hides this.
 */
const PLANE_D = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";
const RAD = Math.PI / 180;
const LAT_N = 78;
const LAT_S = -58;
const STEP = 2;
const BURST = 1.2; // the map forms before the plane leaves
const FLIGHT = 2.8; // seconds from takeoff to touchdown when the page is already loaded
const MAX_S = 7; // give up waiting for the load event after this
const HOLD = 0.8; // seconds between touchdown and the wrap
const WRAP = 1.6; // seconds the map takes to become the globe
const FALLBACK = { city: "Singapore", code: "SIN", lat: 1.35, lon: 103.82 };
const INK = "20, 20, 20";
const OR = "244, 81, 30";

type Dest = { code: string; lat: number; lon: number; local: boolean };
type Dot = { lon: number; lat: number; fx: number; fy: number; sx: number; sy: number; delay: number; wd: number };

const status = (v: number) => (v < 10 ? "Boarding" : v < 86 ? "En route" : v < 100 ? "Final approach" : "Landed");
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export default function Preloader() {
  const [gone, setGone] = useState(false);
  const [dest, setDest] = useState<Dest | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const destRef = useRef<Dest | null>(null);

  // where we fly to
  useEffect(() => {
    if (!document.documentElement.classList.contains("pre")) return undefined;
    let live = true;
    const pick = (v: Visitor | null) => {
      if (!live || destRef.current) return;
      const t = v ?? FALLBACK;
      const local = Math.abs(t.lat - HQ.lat) < 1.5 && Math.abs(t.lon - HQ.lon) < 1.5;
      destRef.current = { code: local ? HQ.code : t.code, lat: t.lat, lon: t.lon, local };
      setDest(destRef.current);
    };
    getVisitor().then(pick, () => pick(null));
    const t = window.setTimeout(() => pick(null), 700);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("pre")) return undefined; // hidden by CSS; nothing to run
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return undefined;
    const PLANE = new Path2D(PLANE_D); // browser only

    let ready = false;
    let lifted = false;
    Promise.all([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true }))),
    ]).then(() => {
      ready = true;
    });

    let W = 0;
    let H = 0;
    let dpr = 1;
    let map = { x: 0, y: 0, w: 0, h: 0 };
    let dots: Dot[] = [];
    const proj = (lon: number, lat: number) => ({
      x: map.x + ((lon + 180) / 360) * map.w,
      y: map.y + ((LAT_N - lat) / (LAT_N - LAT_S)) * map.h,
    });
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const mw = Math.min(W - 32, 1240);
      const mh = (mw * (LAT_N - LAT_S)) / 360;
      map = { x: (W - mw) / 2, y: Math.max(24, H * 0.44 - mh / 2), w: mw, h: mh };
      const old = dots;
      dots = [];
      let k = 0;
      for (let lat = LAT_N - STEP / 2; lat > LAT_S; lat -= STEP) {
        for (let lon = -180 + STEP / 2; lon < 180; lon += STEP) {
          if (!isLand(lon, lat)) continue;
          const f = proj(lon, lat);
          const prev = old[k];
          // scattered start: far out from the screen centre, in a random direction
          const ang = Math.random() * Math.PI * 2;
          const far = Math.max(W, H) * (0.25 + Math.random() * 0.45);
          dots.push({
            lon,
            lat,
            fx: f.x,
            fy: f.y,
            sx: prev ? prev.sx : W / 2 + Math.cos(ang) * far,
            sy: prev ? prev.sy : H / 2 + Math.sin(ang) * far,
            delay: prev ? prev.delay : 0.05 + ((lon + 180) / 360) * 0.25 + Math.random() * 0.1,
            wd: prev ? prev.wd : ((lon + 180) / 360) * 0.22 + Math.random() * 0.06,
          });
          k++;
        }
      }
    };

    // flight path
    let pts: { x: number; y: number }[] = [];
    let builtFor = "";
    const build = (d: Dest) => {
      const a = proj(HQ.lon, HQ.lat);
      pts = [];
      if (d.local) {
        const R = Math.max(22, map.w * 0.05);
        for (let i = 0; i <= 160; i++) {
          const u = i / 160;
          // a figure-of-eight over Colombo
          pts.push({ x: a.x + R * Math.sin(u * Math.PI * 2), y: a.y - R * 0.55 * Math.sin(u * Math.PI * 4) - R * 0.2 * Math.sin(u * Math.PI * 2) });
        }
      } else {
        const b = proj(d.lon, d.lat);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        let nx = -dy / len;
        let ny = dx / len;
        if (ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        const c = { x: (a.x + b.x) / 2 + nx * len * 0.28, y: (a.y + b.y) / 2 + ny * len * 0.28 };
        for (let i = 0; i <= 160; i++) {
          const u = i / 160;
          const k = 1 - u;
          pts.push({ x: k * k * a.x + 2 * k * u * c.x + u * u * b.x, y: k * k * a.y + 2 * k * u * c.y + u * u * b.y });
        }
      }
      builtFor = `${d.code}:${W}:${H}`;
    };
    const at = (u: number) => {
      const f = Math.min(pts.length - 1, Math.max(0, u * (pts.length - 1)));
      const i = Math.floor(f);
      const j = Math.min(pts.length - 1, i + 1);
      const t = f - i;
      return { x: pts[i].x + (pts[j].x - pts[i].x) * t, y: pts[i].y + (pts[j].y - pts[i].y) * t, i };
    };

    // where the hero globe sits, so the wrap lands on it
    const globeTarget = () => {
      const el = document.querySelector<HTMLElement>(".rg");
      const b = el?.getBoundingClientRect();
      if (!el || !b || b.width < 10) return { cx: W * 0.72, cy: H * 0.48, r: Math.min(W, H) * 0.28 };
      return { cx: b.left + b.width / 2, cy: b.top + b.height / 2, r: Math.min(el.clientWidth, el.clientHeight) * 0.4 };
    };
    const YAW = HQ.lon * RAD - 0.35; // the hero globe's starting pose
    const TILT = 18 * RAD;

    const t0 = performance.now();
    let last = t0;
    let v = 0;
    let landedAt = 0;
    let raf = 0;
    let globe = globeTarget();
    const mono = `${getComputedStyle(document.body).getPropertyValue("--font-geist-mono").trim() || "ui-monospace"}, monospace`;

    const draw = (now: number) => {
      const e = (now - t0) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (e > MAX_S) ready = true;
      // a steady flight; if the page is still loading, the plane holds short of the runway at 92
      const tp = clamp((e - BURST) / FLIGHT);
      const curve = 100 * (tp * tp * (3 - 2 * tp));
      const target = ready ? curve : Math.min(curve, 92);
      v += (target - v) * Math.min(1, dt * 8);
      if (ready && tp >= 1 && v > 99.5) v = 100;
      if (v === 100 && !landedAt) {
        landedAt = now;
        globe = globeTarget();
      }

      const d = destRef.current;
      if (d && builtFor !== `${d.code}:${W}:${H}`) build(d);
      const u = d ? clamp((v - 6) / 94) : 0;
      const since = landedAt ? (now - landedAt) / 1000 : 0;
      const wrap = landedAt ? clamp((since - HOLD) / WRAP) : 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const plane = pts.length ? at(u) : { ...proj(HQ.lon, HQ.lat), i: 0 };
      const lensR = Math.max(36, map.w * 0.09);
      const dst = d && !d.local ? proj(d.lon, d.lat) : proj(HQ.lon, HQ.lat);
      const shockR = landedAt ? since * Math.max(W, H) * 0.7 : -1;
      const dotR = Math.max(0.7, Math.min(1.25, map.w / 1000));

      // the dots: burst in, bend around the plane, ride the shockwave, then wrap into the globe
      ctx.fillStyle = `rgba(${INK}, 0.26)`;
      const hot: { x: number; y: number; s: number; a: number }[] = [];
      for (const p of dots) {
        const a = outCubic(clamp((e - p.delay) / 0.85));
        if (a <= 0) continue;
        let x = p.sx + (p.fx - p.sx) * a;
        let y = p.sy + (p.fy - p.sy) * a;
        let s = dotR;
        let heat = 0;
        let ink = 0;
        if (!wrap) {
          // lens around the plane
          const dx = x - plane.x;
          const dy = y - plane.y;
          const dd = Math.hypot(dx, dy);
          if (dd < lensR && dd > 0.01) {
            const f = (1 - dd / lensR) ** 2;
            x += (dx / dd) * f * 10;
            y += (dy / dd) * f * 10;
            s += f * 1.1;
            ink = f;
          }
          // touchdown shockwave
          if (shockR > 0) {
            const sx = x - dst.x;
            const sy = y - dst.y;
            const sd = Math.hypot(sx, sy);
            const band = Math.abs(sd - shockR);
            if (band < 40 && sd > 0.01) {
              const g = (1 - band / 40) * Math.max(0, 1 - shockR / (Math.max(W, H) * 1.2));
              x += (sx / sd) * g * 12;
              y += (sy / sd) * g * 12;
              s += g * 1.4;
              heat = Math.max(heat, g);
            }
          }
        } else {
          // curl onto the sphere, west to east, lifting off the map in an arc on the way
          const m = inOutCubic(clamp((wrap - p.wd) / (1 - 0.28)));
          const q = rotate(toVec(p.lon, p.lat), YAW, TILT);
          const gx = globe.cx + q[0] * globe.r;
          const gy = globe.cy - q[1] * globe.r;
          const lift = Math.sin(m * Math.PI) * 60;
          x = x + (gx - x) * m;
          y = y + (gy - y) * m - lift;
          s = dotR + (Math.max(1.4, globe.r / 150) * 0.7 - dotR) * m;
          if (q[2] < 0 && m > 0.5) continue; // the far side of the globe
        }
        if (heat > 0.25) hot.push({ x, y, s, a: a * heat });
        else {
          ctx.globalAlpha = Math.min(1, a * (wrap ? 1 - clamp((wrap - 0.75) / 0.25) : 1) * (1 + ink * 2.2));
          ctx.fillRect(x - s, y - s, s * 2, s * 2);
        }
      }
      ctx.globalAlpha = 1;
      for (const h of hot) {
        ctx.fillStyle = `rgba(${OR}, ${(0.35 + h.a * 0.6).toFixed(3)})`;
        ctx.fillRect(h.x - h.s, h.y - h.s, h.s * 2, h.s * 2);
      }

      const fade = 1 - clamp(wrap * 2.2);
      if (pts.length && fade > 0) {
        ctx.globalAlpha = fade;
        // planned route, faint
        ctx.setLineDash([3, 6]);
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${INK}, 0.22)`;
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
        ctx.setLineDash([]);
        // contrail: thin and old behind, thick and hot near the plane
        const n = plane.i;
        for (let i = 1; i <= n; i++) {
          const age = (n - i) / 70;
          ctx.strokeStyle = `rgba(${OR}, ${Math.max(0.35, 1 - age * 0.8).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, 3.2 * (1 - age));
          ctx.beginPath();
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          ctx.lineTo(i === n ? plane.x : pts[i].x, i === n ? plane.y : pts[i].y);
          ctx.stroke();
        }
        // airports
        ctx.font = `11px ${mono}`;
        const a = proj(HQ.lon, HQ.lat);
        ctx.fillStyle = `rgb(${INK})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${INK}, 0.7)`;
        ctx.fillText(HQ.code, a.x + 9, a.y + 15);
        if (d && !d.local) {
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = landedAt ? `rgb(${OR})` : `rgb(${INK})`;
          ctx.fillStyle = `rgb(${OR})`;
          ctx.beginPath();
          ctx.arc(dst.x, dst.y, 4.5, 0, Math.PI * 2);
          if (landedAt) ctx.fill();
          ctx.stroke();
          ctx.fillStyle = `rgba(${INK}, 0.7)`;
          ctx.fillText(d.code, dst.x + 9, dst.y + 15);
        }
        // the plane, with its shadow on the ground: bigger at cruise height, smaller on approach
        const ahead = at(Math.min(1, u + 0.012));
        const behind = at(Math.max(0, u - 0.012));
        const ang = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) + Math.PI / 2;
        const alt = Math.sin(u * Math.PI);
        const sc = (0.9 + alt * 0.55) * Math.max(0.55, Math.min(1, map.w / 1100));
        ctx.save();
        ctx.translate(plane.x, plane.y);
        ctx.rotate(ang);
        ctx.scale(sc, sc);
        ctx.translate(-12, -12);
        ctx.save();
        ctx.translate(2 + alt * 4, 4 + alt * 10);
        ctx.fillStyle = `rgba(${INK}, 0.12)`;
        ctx.fill(PLANE);
        ctx.restore();
        ctx.fillStyle = `rgb(${INK})`;
        ctx.fill(PLANE);
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // the paper lifts as the map wraps, revealing the page and the real globe
      if (paperRef.current) paperRef.current.style.opacity = String(1 - inOutCubic(clamp((wrap - 0.35) / 0.65)));
      if (hudRef.current) {
        hudRef.current.style.opacity = String(1 - clamp(wrap * 3));
        hudRef.current.style.transform = `translateY(${clamp(wrap * 3) * 24}px)`;
      }
      if (countRef.current) countRef.current.textContent = String(Math.floor(v)).padStart(3, "0");
      if (statusRef.current) statusRef.current.textContent = status(v);

      // the hero starts its entrance as the paper begins to lift
      if (!lifted && wrap > 0.4) {
        lifted = true;
        html.classList.add("lift");
        window.dispatchEvent(new Event(LOADED_EVENT));
      }

      if (wrap >= 1) {
        try {
          sessionStorage.setItem("fd-pre", "1");
        } catch {}
        html.classList.remove("pre", "lift");
        setGone(true);
        return;
      }
      raf = requestAnimationFrame(draw);
    };

    size();
    raf = requestAnimationFrame(draw);
    const onResize = () => {
      size();
      builtFor = "";
      globe = globeTarget();
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  if (gone) return null;
  return (
    <div id="pre" role="status" aria-label="Loading Flyndev" className="fixed inset-0 z-[100] flex-col">
      <div ref={paperRef} className="absolute inset-0 bg-paper" />
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 block h-full w-full" />
      <div ref={hudRef} className="wrap relative mt-auto flex items-end justify-between gap-6 pb-8 sm:pb-10">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-label text-muted">
            FD-001 · {HQ.code} → {dest ? dest.code : "···"}
          </span>
          <span ref={statusRef} className="text-[13px] font-medium text-ink">
            Boarding
          </span>
        </div>
        <div className="flex items-start gap-1 text-ink">
          <span ref={countRef} className="font-mono text-[64px] font-medium leading-[0.85] tabular-nums sm:text-[112px]">
            000
          </span>
          <span className="mt-1 font-mono text-label text-muted">%</span>
        </div>
      </div>
    </div>
  );
}

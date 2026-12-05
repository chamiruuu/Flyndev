"use client";

import { useEffect, useRef, useState } from "react";
import { isLand } from "@/components/ui/route-globe-utils/globe";
import { HQ, getVisitor, type Visitor } from "@/lib/visitor";

/**
 * Owner's pick (2026-12-05): the loading screen is a flight. A flat world map in the globe's land dots, a
 * plane flying from Colombo to the visitor's own city (a loop over Colombo for local visitors), and a count
 * from 0 to 100 bottom right that follows real loading (fonts and the window load event).
 *
 * Shown once per browser session, at least ~0.9 s and at most ~3 s. The inline script in the root layout adds
 * the `pre` class to <html> before paint when it should show; without that class (JS off, reduced motion,
 * already seen) the overlay is hidden by CSS and never flashes.
 */
const PLANE_D = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";
const LAT_N = 78;
const LAT_S = -58;
const STEP = 2;
const MIN_S = 0.9;
const MAX_S = 3;
const FALLBACK = { city: "Singapore", code: "SIN", lat: 1.35, lon: 103.82 };
const INK = "20, 20, 20";
const ORANGE = "#f4511e";

type Dest = { code: string; lat: number; lon: number; local: boolean };

const status = (v: number) => (v < 12 ? "Boarding" : v < 86 ? "En route" : v < 100 ? "Final approach" : "Landed");

export default function Preloader() {
  const [gone, setGone] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [dest, setDest] = useState<Dest | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const destRef = useRef<Dest | null>(null);

  // where we fly to: the visitor's city, or Singapore if the lookup is slow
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

    const PLANE = new Path2D(PLANE_D); // browser only (Path2D does not exist on the server)
    let ready = false;
    Promise.all([document.fonts?.ready ?? Promise.resolve(), new Promise<void>((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })))]).then(() => {
      ready = true;
    });

    let W = 0;
    let H = 0;
    let dpr = 1;
    let dots: { x: number; y: number }[] = [];
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      dots = [];
      for (let lat = LAT_N - STEP / 2; lat > LAT_S; lat -= STEP) {
        for (let lon = -180 + STEP / 2; lon < 180; lon += STEP) {
          if (isLand(lon, lat)) dots.push(proj(lon, lat));
        }
      }
    };
    const proj = (lon: number, lat: number) => ({ x: ((lon + 180) / 360) * W, y: ((LAT_N - lat) / (LAT_N - LAT_S)) * H });

    // the flight path, sampled; rebuilt when the destination or size changes
    let pts: { x: number; y: number }[] = [];
    let builtFor = "";
    const build = (d: Dest) => {
      const a = proj(HQ.lon, HQ.lat);
      pts = [];
      if (d.local) {
        const R = Math.max(18, W * 0.035);
        for (let i = 0; i <= 120; i++) {
          const u = i / 120;
          pts.push({ x: a.x + R * Math.sin(u * Math.PI * 2), y: a.y - R + R * Math.cos(u * Math.PI * 2) });
        }
      } else {
        const b = proj(d.lon, d.lat);
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy);
        // bow the route towards the pole, like a great circle on a flat map
        let nx = -dy / len;
        let ny = dx / len;
        if (ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        const c = { x: (a.x + b.x) / 2 + nx * len * 0.22, y: (a.y + b.y) / 2 + ny * len * 0.22 };
        for (let i = 0; i <= 120; i++) {
          const u = i / 120;
          const k = 1 - u;
          pts.push({ x: k * k * a.x + 2 * k * u * c.x + u * u * b.x, y: k * k * a.y + 2 * k * u * c.y + u * u * b.y });
        }
      }
      builtFor = `${d.code}:${W}`;
    };
    const at = (u: number) => {
      const f = Math.min(pts.length - 1, Math.max(0, u * (pts.length - 1)));
      const i = Math.floor(f);
      const j = Math.min(pts.length - 1, i + 1);
      const t = f - i;
      return { x: pts[i].x + (pts[j].x - pts[i].x) * t, y: pts[i].y + (pts[j].y - pts[i].y) * t, i };
    };

    const t0 = performance.now();
    let last = t0;
    let v = 0;
    let done = 0;
    let raf = 0;
    let exitTimer = 0;

    const draw = (now: number) => {
      const e = (now - t0) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (e > MAX_S) ready = true;
      const target = ready && e > MIN_S ? 100 : 90 * (1 - Math.exp(-e / 0.8));
      v += (target - v) * Math.min(1, dt * (ready ? 7 : 4));
      if (ready && e > MIN_S && v > 99.4) v = 100;

      const d = destRef.current;
      if (d && builtFor !== `${d.code}:${W}`) build(d);
      const u = d ? v / 100 : 0;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const plane = pts.length ? at(u) : { ...proj(HQ.lon, HQ.lat), i: 0 };

      // the map: land dots, a little darker under the plane
      const glow = Math.max(24, W * 0.05);
      for (const p of dots) {
        const dd = Math.hypot(p.x - plane.x, p.y - plane.y);
        const near = dd < glow ? 1 - dd / glow : 0;
        ctx.fillStyle = `rgba(${INK}, ${(0.2 + near * 0.4).toFixed(3)})`;
        const r = Math.max(0.6, Math.min(1, W / 1200)) + near * 0.4;
        ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
      }

      // the route: flown part in orange, the rest faint
      if (pts.length) {
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = `rgba(${INK}, 0.18)`;
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
        ctx.stroke();
        ctx.strokeStyle = ORANGE;
        ctx.beginPath();
        for (let i = 0; i <= plane.i; i++) (i ? ctx.lineTo(pts[i].x, pts[i].y) : ctx.moveTo(pts[i].x, pts[i].y));
        ctx.lineTo(plane.x, plane.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // airports
      const a = proj(HQ.lon, HQ.lat);
      ctx.font = `11px ${getComputedStyle(document.body).getPropertyValue("--font-geist-mono") || "monospace"}, monospace`;
      ctx.fillStyle = `rgb(${INK})`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(${INK}, 0.6)`;
      ctx.fillText(HQ.code, a.x + 8, a.y + 14);
      if (d && !d.local) {
        const b = proj(d.lon, d.lat);
        const landed = v >= 99.9;
        ctx.strokeStyle = landed ? ORANGE : `rgb(${INK})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4, 0, Math.PI * 2);
        if (landed) {
          ctx.fillStyle = ORANGE;
          ctx.fill();
          const k = Math.min(1, (now - done) / 600);
          if (done) {
            ctx.strokeStyle = `rgba(244, 81, 30, ${(1 - k).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 4 + k * 22, 0, Math.PI * 2);
          }
        }
        ctx.stroke();
        ctx.fillStyle = `rgba(${INK}, 0.6)`;
        ctx.fillText(d.code, b.x + 8, b.y + 14);
      }

      // the plane, nose along the route
      if (pts.length) {
        const ahead = at(Math.min(1, u + 0.01));
        const behind = at(Math.max(0, u - 0.01));
        const ang = Math.atan2(ahead.y - behind.y, ahead.x - behind.x) + Math.PI / 2;
        ctx.save();
        ctx.translate(plane.x, plane.y);
        ctx.rotate(ang);
        ctx.scale(0.85, 0.85);
        ctx.translate(-12, -12);
        ctx.fillStyle = `rgb(${INK})`;
        ctx.fill(PLANE);
        ctx.restore();
      }

      if (countRef.current) countRef.current.textContent = String(Math.floor(v)).padStart(3, "0");
      if (statusRef.current) statusRef.current.textContent = status(v);

      if (v === 100 && !done) {
        done = now;
        exitTimer = window.setTimeout(() => {
          setLeaving(true);
          try {
            sessionStorage.setItem("fd-pre", "1");
          } catch {}
          exitTimer = window.setTimeout(() => {
            html.classList.remove("pre");
            setGone(true);
          }, 650);
        }, 450);
      }
      if (!done || now - done < 700) raf = requestAnimationFrame(draw);
    };

    size();
    raf = requestAnimationFrame(draw);
    const onResize = () => {
      size();
      builtFor = "";
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(exitTimer);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  if (gone) return null;
  return (
    <div
      id="pre"
      role="status"
      aria-label="Loading Flyndev"
      className={`fixed inset-0 z-[100] flex-col bg-paper transition-opacity duration-[600ms] ${leaving ? "pointer-events-none opacity-0" : ""}`}
    >
      <div className="relative flex flex-1 items-center justify-center px-5">
        <canvas
          ref={canvasRef}
          aria-hidden
          className={`block aspect-[360/136] w-full max-w-[1200px] transition-transform duration-[650ms] ease-[cubic-bezier(.2,.8,.2,1)] ${leaving ? "scale-[1.03]" : ""}`}
        />
      </div>
      <div className="wrap flex items-end justify-between gap-6 pb-8 sm:pb-10">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-label text-muted">
            FD-001 · {HQ.code} → {dest ? dest.code : "···"}
          </span>
          <span ref={statusRef} className="text-[13px] font-medium text-ink">
            Boarding
          </span>
        </div>
        <div className="flex items-start gap-1 text-ink">
          <span ref={countRef} className="font-mono text-[56px] font-medium leading-none tabular-nums sm:text-[72px]">
            000
          </span>
          <span className="mt-1 font-mono text-label text-muted">%</span>
        </div>
      </div>
    </div>
  );
}

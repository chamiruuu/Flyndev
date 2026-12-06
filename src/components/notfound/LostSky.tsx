"use client";

import { useEffect, useRef } from "react";
import { onLoaderDone } from "@/lib/preloader";

/**
 * The 404 sky. "404" is drawn in a few thousand dots (the same dot language as the preloader and the globe).
 * A lost plane, FD 404, flies a holding pattern round it and its wake bends the dots aside. The pointer is
 * turbulence. A tap anywhere calls a go-around: a shockwave blows the dots out, the plane turns to fly
 * through that spot, and the dots regroup as the next word (404, LOST, SOS). A radar sweep keeps passing
 * over the dots and warms them orange.
 *
 * Canvas only, sized from the [data-sky] box the layout leaves for it. Reduced motion: one still frame,
 * a tap just swaps the word. Paused when off screen or the tab is hidden.
 */
const PLANE_D = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";
const WORDS = ["404", "LOST", "SOS"];

type Dot = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; hot: number };
type Wave = { x: number; y: number; r: number; life: number };

const css = (name: string, fallback: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export default function LostSky({ onWord }: { onWord?: (word: string, count: number) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onWordRef = useRef(onWord);
  useEffect(() => {
    onWordRef.current = onWord;
  }, [onWord]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    const box = host?.querySelector<HTMLElement>("[data-sky]");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !box || !ctx) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const PLANE = new Path2D(PLANE_D); // browser only, so never at module level
    const ink = hexRgb(css("--c-ink", "#141414"));
    const orange = hexRgb(css("--c-orange", "#f4511e"));
    const fontFamily = getComputedStyle(document.body).getPropertyValue("--font-display").trim() || "sans-serif";
    // colour steps from ink to orange, so the dots draw in a handful of fills rather than one each
    const STEPS = 6;
    const fills = Array.from({ length: STEPS }, (_, i) => {
      const k = i / (STEPS - 1);
      const c = ink.map((v, j) => Math.round(v + (orange[j] - v) * k));
      return `rgba(${c[0]},${c[1]},${c[2]},${0.78 + 0.22 * k})`;
    });

    let W = 0;
    let H = 0;
    let dpr = 1;
    let step = 8; // dot spacing
    let rad = 2.4;
    const region = { x: 0, y: 0, w: 0, h: 0, cx: 0, cy: 0 };
    let dots: Dot[] = [];
    let word = 0;
    let taps = 0;
    const waves: Wave[] = [];
    const pointer = { x: -9999, y: -9999, on: false };

    // the plane: steers toward a "carrot", either the next point of its holding pattern or a tapped spot
    const plane = { x: 0, y: 0, hd: 0, speed: 150, divert: null as null | { x: number; y: number } };
    let trail: { x: number; y: number }[] = [];
    let sweep = -Math.PI / 2;
    let started = false;
    let raf = 0;
    let last = 0;
    let visible = true;

    // sample a word into target points that fill the region
    const targetsFor = (text: string) => {
      const off = document.createElement("canvas");
      const ow = Math.max(1, Math.floor(region.w));
      const oh = Math.max(1, Math.floor(region.h));
      off.width = ow;
      off.height = oh;
      const o = off.getContext("2d")!;
      o.font = `500 100px ${fontFamily}`;
      const m = o.measureText(text);
      const size = Math.min((ow * 0.94 * 100) / m.width, oh * 0.92);
      o.font = `500 ${size}px ${fontFamily}`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#000";
      o.fillText(text, ow / 2, oh / 2 + size * 0.06);
      const data = o.getImageData(0, 0, ow, oh).data;
      const pts: [number, number][] = [];
      for (let y = step / 2; y < oh; y += step)
        for (let x = step / 2; x < ow; x += step) if (data[(Math.floor(y) * ow + Math.floor(x)) * 4 + 3] > 128) pts.push([region.x + x, region.y + y]);
      return pts;
    };

    // give every dot a place in the word; spare dots double up on random points so nothing floats loose
    const assign = (text: string) => {
      const pts = targetsFor(text);
      if (!pts.length) return;
      const n = Math.max(pts.length, dots.length);
      while (dots.length < n) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.max(W, H) * (0.6 + Math.random() * 0.4);
        dots.push({ x: region.cx + Math.cos(a) * r, y: region.cy + Math.sin(a) * r, vx: 0, vy: 0, tx: 0, ty: 0, hot: 0 });
      }
      // shuffle the points so dots cross over each other on the way: the regroup reads as a swarm
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      dots.forEach((d, i) => {
        const p = pts[i % pts.length];
        // spare dots sit exactly on a taken point, so the word stays a clean grid
        d.tx = p[0];
        d.ty = p[1];
      });
    };

    const ellipse = (u: number) => ({
      x: region.cx + Math.cos(u) * region.w * 0.56,
      y: region.cy + Math.sin(u) * region.h * 0.66,
    });

    const layout = () => {
      const hb = host.getBoundingClientRect();
      const bb = box.getBoundingClientRect();
      W = hb.width;
      H = hb.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      region.x = bb.left - hb.left;
      region.y = bb.top - hb.top;
      region.w = bb.width;
      region.h = bb.height;
      region.cx = region.x + region.w / 2;
      region.cy = region.y + region.h / 2;
      step = Math.max(5, Math.min(9, region.w / 78));
      rad = step * 0.3;
      plane.speed = Math.max(110, Math.min(170, region.w * 0.24));
      const keep = dots.length > 0;
      if (!keep) dots = [];
      assign(WORDS[word]);
      if (!keep && reduce) dots.forEach((d) => ((d.x = d.tx), (d.y = d.ty)));
      if (!trail.length) {
        const p = ellipse(-2.4);
        plane.x = p.x;
        plane.y = p.y;
        plane.hd = -2.4 + Math.PI / 2;
      }
    };

    const tap = (x: number, y: number) => {
      taps += 1;
      word = (word + 1) % WORDS.length;
      assign(WORDS[word]);
      onWordRef.current?.(WORDS[word], taps);
      if (reduce) {
        dots.forEach((d) => ((d.x = d.tx), (d.y = d.ty)));
        draw();
        return;
      }
      waves.push({ x, y, r: 0, life: 1 });
      plane.divert = { x, y };
    };

    const step_ = (dt: number) => {
      // plane
      const carrot = plane.divert ?? ellipse(Math.atan2((plane.y - region.cy) / (region.h * 0.66), (plane.x - region.cx) / (region.w * 0.56)) + 0.45);
      const want = Math.atan2(carrot.y - plane.y, carrot.x - plane.x);
      let turn = want - plane.hd;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      const maxTurn = (plane.divert ? 3.2 : 1.6) * dt;
      plane.hd += Math.max(-maxTurn, Math.min(maxTurn, turn));
      const v = plane.speed * (plane.divert ? 1.5 : 1);
      plane.x += Math.cos(plane.hd) * v * dt;
      plane.y += Math.sin(plane.hd) * v * dt;
      if (plane.divert && Math.hypot(plane.divert.x - plane.x, plane.divert.y - plane.y) < 26) plane.divert = null;
      trail.push({ x: plane.x, y: plane.y });
      if (trail.length > 90) trail = trail.slice(-90);

      // waves
      for (const w of waves) {
        w.r += 900 * dt;
        w.life -= dt * 0.9;
      }
      while (waves.length && waves[0].life <= 0) waves.shift();

      sweep += dt * 1.25;

      const k = started ? 26 : 0; // spring
      const damp = Math.exp(-dt * 7);
      const pr = Math.max(70, region.w * 0.09);
      for (const d of dots) {
        let ax = (d.tx - d.x) * k;
        let ay = (d.ty - d.y) * k;
        // turbulence round the pointer
        if (pointer.on) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const q = dx * dx + dy * dy;
          if (q < pr * pr && q > 0.01) {
            const dist = Math.sqrt(q);
            const f = (1 - dist / pr) ** 2 * 5200;
            ax += (dx / dist) * f;
            ay += (dy / dist) * f;
            d.hot = Math.max(d.hot, 1 - dist / pr);
          }
        }
        // the plane's wake
        const px = d.x - plane.x;
        const py = d.y - plane.y;
        const pq = px * px + py * py;
        if (pq < 2600 && pq > 0.01) {
          const dist = Math.sqrt(pq);
          const f = (1 - dist / 51) * 3800;
          ax += (px / dist) * f;
          ay += (py / dist) * f;
          d.hot = Math.max(d.hot, 0.9);
        }
        // shockwaves
        for (const w of waves) {
          const wx = d.x - w.x;
          const wy = d.y - w.y;
          const dist = Math.hypot(wx, wy) || 1;
          const band = Math.abs(dist - w.r);
          if (band < 46) {
            const f = (1 - band / 46) * 9000 * w.life;
            ax += (wx / dist) * f;
            ay += (wy / dist) * f;
            d.hot = 1;
          }
        }
        // radar sweep warms the dots it passes
        const a = Math.atan2(d.y - region.cy, d.x - region.cx);
        let da = sweep - a;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (da > 0 && da < 0.12) d.hot = Math.max(d.hot, 0.55);

        d.vx = (d.vx + ax * dt) * damp;
        d.vy = (d.vy + ay * dt) * damp;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        d.hot = Math.max(0, d.hot - dt * 0.9);
      }
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // radar sweep: one faint line from the centre of the word
      if (!reduce && started) {
        const R = Math.hypot(region.w, region.h) * 0.62;
        ctx.save();
        ctx.beginPath();
        ctx.rect(region.x - 24, region.y - 24, region.w + 48, region.h + 48); // keep it off the words
        ctx.clip();
        const g =ctx.createLinearGradient(region.cx, region.cy, region.cx + Math.cos(sweep) * R, region.cy + Math.sin(sweep) * R);
        g.addColorStop(0, "rgba(244,81,30,0)");
        g.addColorStop(1, "rgba(244,81,30,0.28)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(region.cx, region.cy);
        ctx.lineTo(region.cx + Math.cos(sweep) * R, region.cy + Math.sin(sweep) * R);
        ctx.stroke();
        ctx.restore();
      }

      // the dots, one fill per colour step
      const buckets: Dot[][] = Array.from({ length: STEPS }, () => []);
      for (const d of dots) buckets[Math.min(STEPS - 1, Math.round(d.hot * (STEPS - 1)))].push(d);
      buckets.forEach((list, i) => {
        if (!list.length) return;
        ctx.fillStyle = fills[i];
        ctx.beginPath();
        const r = rad * (1 + (i / (STEPS - 1)) * 0.45);
        for (const d of list) {
          ctx.moveTo(d.x + r, d.y);
          ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      });

      // shockwave rings
      for (const w of waves) {
        ctx.strokeStyle = `rgba(244,81,30,${0.5 * w.life})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!started) return;

      // contrail: dashed, fading out behind the plane (one stroke per piece, so no dark beads)
      ctx.setLineDash([5, 6]);
      ctx.lineCap = "round";
      for (let i = 1; i < trail.length; i += 3) {
        const k = i / trail.length;
        ctx.strokeStyle = `rgba(20,20,20,${0.38 * k})`;
        ctx.lineWidth = 1 + k;
        ctx.beginPath();
        ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
        ctx.lineTo(trail[Math.min(trail.length - 1, i + 2)].x, trail[Math.min(trail.length - 1, i + 2)].y);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // the plane, its shadow and its callsign
      const ang = plane.hd + Math.PI / 2;
      ctx.save();
      ctx.translate(plane.x + 10, plane.y + 16);
      ctx.rotate(ang);
      ctx.scale(1.25, 1.25);
      ctx.translate(-12, -12);
      ctx.fillStyle = "rgba(20,20,20,0.12)";
      ctx.fill(PLANE);
      ctx.restore();
      ctx.save();
      ctx.translate(plane.x, plane.y);
      ctx.rotate(ang);
      ctx.scale(1.25, 1.25);
      ctx.translate(-12, -12);
      ctx.fillStyle = `rgb(${ink.join(",")})`;
      ctx.fill(PLANE);
      ctx.restore();
      ctx.font = "500 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillStyle = `rgb(${orange.join(",")})`;
      ctx.fillText("FD 404", plane.x + 20, plane.y - 14);
    };

    const loop = (t: number) => {
      raf = 0;
      const dt = Math.min(0.033, last ? (t - last) / 1000 : 0.016);
      last = t;
      step_(dt);
      draw();
      if (visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!raf && !reduce && visible && !document.hidden) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    layout();
    if (reduce) {
      started = true;
      draw();
    } else {
      draw();
      kick();
    }

    // events: the whole section is the sky, apart from its links and buttons
    const isControl = (el: EventTarget | null) => el instanceof Element && !!el.closest("a,button,input,textarea,select,[role=button]");
    const onMove = (e: PointerEvent) => {
      const b = host.getBoundingClientRect();
      pointer.x = e.clientX - b.left;
      pointer.y = e.clientY - b.top;
      pointer.on = e.pointerType === "mouse" || e.buttons > 0;
    };
    const onLeave = () => (pointer.on = false);
    const onDown = (e: PointerEvent) => {
      if (isControl(e.target) || e.button > 0) return;
      const b = host.getBoundingClientRect();
      tap(e.clientX - b.left, e.clientY - b.top);
      kick();
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onLeave();
    };
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointerdown", onDown);

    const ro = new ResizeObserver(() => {
      layout();
      if (reduce) {
        dots.forEach((d) => ((d.x = d.tx), (d.y = d.ty)));
        draw();
      }
    });
    ro.observe(host);
    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      kick();
    });
    io.observe(host);
    const onVis = () => kick();
    document.addEventListener("visibilitychange", onVis);
    // the heading face may still be loading: sample the word again once it is in
    let alive = true;
    document.fonts?.ready.then(() => {
      if (!alive) return;
      assign(WORDS[word]);
      if (reduce) {
        dots.forEach((d) => ((d.x = d.tx), (d.y = d.ty)));
        draw();
      }
    });
    // the dots rush in from all round once the preloader (first visit) has lifted
    const stop = onLoaderDone(() => {
      started = true;
      kick();
    });

    return () => {
      alive = false;
      stop();
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerup", onUp);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 z-0 h-full w-full" />;
}

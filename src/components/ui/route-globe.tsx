"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { drawGlobe, landDots, rotate, slerp, toVec, type Vec3, type Wave } from "./route-globe-utils/globe";
import "./global.css";

/**
 * Route Globe
 * A dotted globe with flight arcs from one hub. Each route lifts off the surface on a great
 * circle; a comet runs along it and the destination pulses when it lands. Drag to spin; it
 * turns slowly on its own when left alone.
 *
 * Flyndev additions to the supplied component: an optional `tag` on a place draws a short label
 * beside its pin (used for "YOU"), and the pointerleave listener is removed on unmount.
 *
 * Flyndev interaction (owner asked for something bolder, 2026-12-03):
 *  - hover: land dots near the pointer push outward and swell (no orange, owner 2026-12-05), with a coordinates label
 *    showing the coordinates under the pointer
 *  - click or tap anywhere on Earth: a shockwave runs over the surface from that spot and a new flight
 *    takes off from the hub to it, lands, shows its flight number, then fades
 *  - idle: a soft departure ripple leaves the hub every few seconds
 */

export type Place = { name: string; lon: number; lat: number; note?: string; tag?: string };

const MUSCAT: Place = { name: "Muscat", lon: 58.41, lat: 23.59 };
const DEST: Place[] = [
  { name: "London", lon: -0.13, lat: 51.5, note: "7h 45m" },
  { name: "Istanbul", lon: 28.98, lat: 41.01, note: "4h 50m" },
  { name: "Cairo", lon: 31.24, lat: 30.04, note: "4h 10m" },
  { name: "Nairobi", lon: 36.82, lat: -1.29, note: "5h 05m" },
  { name: "Zanzibar", lon: 39.2, lat: -6.16, note: "5h 30m" },
  { name: "Mumbai", lon: 72.88, lat: 19.08, note: "2h 55m" },
  { name: "Kathmandu", lon: 85.32, lat: 27.72, note: "4h 15m" },
  { name: "Bangkok", lon: 100.5, lat: 13.76, note: "6h 20m" },
  { name: "Kuala Lumpur", lon: 101.69, lat: 3.14, note: "7h 05m" },
  { name: "Manila", lon: 120.98, lat: 14.6, note: "8h 40m" },
];

export type GlobeTheme = {
  ground: string;
  land: string;
  arc: string;
  glow: string;
  text: string;
  muted: string;
};

type Props = {
  hub?: Place;
  places?: Place[];
  theme?: GlobeTheme;
  motion?: "full" | "reduced";
  className?: string;
  style?: CSSProperties;
};

const NIGHT: GlobeTheme = {
  ground: "#06080d",
  land: "#9fb4d6",
  arc: "#ffb547",
  glow: "rgb(90 140 255 / 0.18)",
  text: "#eef2fb",
  muted: "#7c8aa5",
};

export function RouteGlobe({ hub = MUSCAT, places = DEST, theme = NIGHT, motion = "full", className = "", style }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [hover, setHover] = useState<{ p: Place; x: number; y: number } | null>(null);

  useEffect(() => {
    const el = host.current,
      cv = canvas.current;
    if (!el || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const reduced = motion === "reduced" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dots = landDots(window.innerWidth < 640 ? 18000 : 30000);
    const H = toVec(hub.lon, hub.lat);
    const routes = places.map((p, i) => ({ p, v: toVec(p.lon, p.lat), offset: i / places.length }));
    const RAD = Math.PI / 180;
    const st = {
      yaw: hub.lon * RAD - 0.35,
      tilt: 18 * RAD,
      vy: 0,
      vt: 0,
      drag: false,
      px: 0,
      py: 0,
      last: 0,
      idle: 0,
    };
    let W = 0,
      Hh = 0,
      dpr = 1,
      raf = 0,
      alive = true,
      visible = true;
    const t0 = performance.now();
    const pins: { p: Place; x: number; y: number; front: boolean }[] = [];
    // pointer lens (canvas px; x/y smoothed, tx/ty the pointer itself)
    const lens = { x: 0, y: 0, tx: 0, ty: 0, on: 0, target: 0, inside: false };
    const ripples: { v: Vec3; t0: number; amp: number }[] = [];
    const flights: { v: Vec3; t0: number; label: string }[] = [];
    let flightNo = 100;
    let nextPulse = t0 + 1600;
    const down = { x: 0, y: 0, t: 0 };
    const RIPPLE_S = 2.2;
    // screen point (canvas px) to a point on the unrotated sphere, or null off the disc
    const unproject = (sx: number, sy: number): Vec3 | null => {
      const r = Math.min(el.clientWidth, el.clientHeight) * 0.4;
      const x = (sx - W / 2) / r,
        y = -(sy - Hh / 2) / r;
      const q = x * x + y * y;
      if (q > 1) return null;
      const z = Math.sqrt(1 - q);
      const ct = Math.cos(st.tilt),
        sn = Math.sin(st.tilt),
        cyw = Math.cos(st.yaw),
        syw = Math.sin(st.yaw);
      const y0 = y * ct + z * sn;
      const z1 = -y * sn + z * ct;
      return [x * cyw + z1 * syw, y0, -x * syw + z1 * cyw];
    };
    const coords = (v: Vec3) => {
      const lat = Math.asin(Math.max(-1, Math.min(1, v[1]))) / RAD;
      const lon = Math.atan2(v[0], v[2]) / RAD;
      return `${Math.abs(lat).toFixed(1)}°${lat >= 0 ? "N" : "S"} ${Math.abs(lon).toFixed(1)}°${lon >= 0 ? "E" : "W"}`;
    };

    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      // The canvas may be larger than the box (see .rg__canvas), so arcs and labels are not cut off.
      W = cv.clientWidth;
      Hh = cv.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(Hh * dpr);
    };
    const project = (v: Vec3, lift: number, r: number, cx: number, cy: number) => {
      const [x, y, z] = rotate(v, st.yaw, st.tilt);
      return { x: cx + x * r * lift, y: cy - y * r * lift, z };
    };

    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, Hh);
      const r = Math.min(el.clientWidth, el.clientHeight) * 0.4,
        cx = W / 2,
        cy = Hh / 2;
      if (!reduced && now > nextPulse) {
        ripples.push({ v: H, t0: now, amp: 0.55 });
        nextPulse = now + 5200;
      }
      const waves: Wave[] = [];
      for (let i = ripples.length - 1; i >= 0; i--) {
        const age = Math.max(0, (now - ripples[i].t0) / 1000);
        if (age > RIPPLE_S) {
          ripples.splice(i, 1);
          continue;
        }
        waves.push({ v: ripples[i].v, front: age * 1.7, amp: ripples[i].amp * Math.pow(1 - age / RIPPLE_S, 1.5) });
      }
      drawGlobe(ctx, dots, { cx, cy, r, yaw: st.yaw, tilt: st.tilt }, theme.land, Math.max(1.4, r / 150), theme.glow, {
        lens: { x: lens.x, y: lens.y, on: lens.on, reach: r * 0.26 },
        waves,
        accent: theme.arc,
      });
      const t = (now - t0) / 1000;
      pins.length = 0;
      ctx.lineCap = "round";
      for (const rt of routes) {
        const ang = Math.acos(Math.max(-1, Math.min(1, H[0] * rt.v[0] + H[1] * rt.v[1] + H[2] * rt.v[2])));
        const height = 0.06 + ang * 0.12;
        const pts: { x: number; y: number; z: number }[] = [];
        for (let k = 0; k <= 48; k++) {
          const u = k / 48;
          pts.push(project(slerp(H, rt.v, u), 1 + Math.sin(Math.PI * u) * height, r, cx, cy));
        }
        // the arc: faint where it passes behind the globe
        ctx.strokeStyle = theme.arc;
        ctx.lineWidth = 1.1;
        for (let k = 0; k < 48; k++) {
          const a = pts[k],
            b = pts[k + 1];
          const hidden = a.z < 0 && Math.hypot(a.x - cx, a.y - cy) < r;
          ctx.globalAlpha = hidden ? 0.06 : 0.38;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        // the comet: a bright head with a fading tail, looping with its own offset
        const cycle = 3.6,
          ph = reduced ? 0.999 : (t / cycle + rt.offset) % 1;
        const run = Math.min(1, ph / 0.7);
        const head = Math.floor(run * 48);
        for (let k = Math.max(0, head - 10); k < head; k++) {
          const a = pts[k],
            b = pts[k + 1];
          if (a.z < 0 && Math.hypot(a.x - cx, a.y - cy) < r) continue;
          ctx.globalAlpha = (1 - (head - k) / 10) * 0.95;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        const end = pts[48];
        const front = end.z > 0;
        pins.push({ p: rt.p, x: end.x, y: end.y, front });
        if (front) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = theme.arc;
          ctx.beginPath();
          ctx.arc(end.x, end.y, rt.p.tag ? 3.6 : 2.6, 0, Math.PI * 2);
          ctx.fill();
          // arrival pulse
          if (ph > 0.7) {
            const k = (ph - 0.7) / 0.3;
            ctx.globalAlpha = 1 - k;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(end.x, end.y, 3 + k * 16, 0, Math.PI * 2);
            ctx.stroke();
          }
          if (rt.p.tag) {
            ctx.globalAlpha = 1;
            ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
            const w = ctx.measureText(rt.p.tag).width + 12;
            const tx = end.x + 9,
              ty = end.y - 9;
            ctx.fillStyle = theme.arc;
            ctx.beginPath();
            ctx.roundRect(tx, ty - 10, w, 19, 9.5);
            ctx.fill();
            ctx.fillStyle = theme.ground;
            ctx.fillText(rt.p.tag, tx + 6, ty + 3.5);
          }
        }
      }
      // flights the visitor launched by clicking
      for (let i = flights.length - 1; i >= 0; i--) {
        const fl = flights[i];
        const age = Math.max(0, (now - fl.t0) / 1000); // a click can land just after this frame began
        const life = reduced ? 1 : Math.max(0, 1 - Math.max(0, age - 5) / 2.5);
        if (life <= 0) {
          flights.splice(i, 1);
          continue;
        }
        const ang = Math.acos(Math.max(-1, Math.min(1, H[0] * fl.v[0] + H[1] * fl.v[1] + H[2] * fl.v[2])));
        const height = 0.08 + ang * 0.14;
        const pts: { x: number; y: number; z: number }[] = [];
        for (let k = 0; k <= 48; k++) {
          const u = k / 48;
          pts.push(project(slerp(H, fl.v, u), 1 + Math.sin(Math.PI * u) * height, r, cx, cy));
        }
        const fly = reduced ? 1 : Math.min(1, age / 1.5);
        const run = 1 - Math.pow(1 - fly, 2.2);
        const head = run * 48;
        ctx.strokeStyle = theme.arc;
        ctx.lineWidth = 1.8;
        for (let k = 0; k < Math.ceil(head); k++) {
          const a = pts[k],
            b = pts[k + 1];
          const hidden = a.z < 0 && Math.hypot(a.x - cx, a.y - cy) < r;
          ctx.globalAlpha = (hidden ? 0.12 : 0.9) * life;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        if (fly < 1) {
          // the aircraft: a small orange arrowhead along the arc
          const k = Math.min(47, Math.floor(head));
          const a = pts[k],
            b = pts[k + 1];
          const fx = a.x + (b.x - a.x) * (head - k),
            fy = a.y + (b.y - a.y) * (head - k);
          ctx.save();
          ctx.translate(fx, fy);
          ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
          ctx.globalAlpha = 1;
          ctx.fillStyle = theme.arc;
          ctx.beginPath();
          ctx.moveTo(7, 0);
          ctx.lineTo(-5, -5);
          ctx.lineTo(-2, 0);
          ctx.lineTo(-5, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        } else {
          const end = pts[48];
          if (end.z > 0) {
            const k = reduced ? 1 : Math.min(1, (age - 1.5) / 1);
            ctx.globalAlpha = life;
            ctx.fillStyle = theme.arc;
            ctx.beginPath();
            ctx.arc(end.x, end.y, 3.6, 0, Math.PI * 2);
            ctx.fill();
            if (k < 1) {
              ctx.globalAlpha = (1 - k) * life;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(end.x, end.y, 4 + k * 22, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.globalAlpha = life;
            ctx.font = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
            const w = ctx.measureText(fl.label).width + 12;
            ctx.beginPath();
            ctx.roundRect(end.x + 9, end.y - 19, w, 19, 9.5);
            ctx.fill();
            ctx.fillStyle = theme.ground;
            ctx.fillText(fl.label, end.x + 15, end.y - 5.5);
          }
        }
      }
      // the hub
      const h = project(H, 1, r, cx, cy);
      if (h.z > 0) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = theme.text;
        ctx.beginPath();
        ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3);
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(h.x, h.y, 9, 0, Math.PI * 2);
        ctx.stroke();
      }
      // the reticle: coordinates under the pointer
      const aim = lens.inside && !st.drag && lens.on > 0.05 ? unproject(lens.tx, lens.ty) : null;
      if (aim) {
        const a = Math.min(1, lens.on);
        // a small label beside the pointer (the site cursor already draws the brackets)
        const line1 = coords(aim);
        const line2 = "Click to fly here";
        const mono = "600 10.5px ui-monospace, SFMono-Regular, Menlo, monospace";
        const body = `500 12px ${getComputedStyle(document.body).fontFamily}`;
        ctx.font = mono;
        const w1 = ctx.measureText(line1).width;
        ctx.font = body;
        const w = Math.max(w1, ctx.measureText(line2).width) + 18;
        const bx = Math.min(lens.tx + 22, W - w - 4),
          by = lens.ty + 18;
        ctx.globalAlpha = a;
        ctx.fillStyle = theme.ground;
        ctx.strokeStyle = "rgba(20, 20, 20, 0.12)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, w, 38, 8);
        ctx.fill();
        ctx.stroke();
        ctx.font = mono;
        ctx.fillStyle = theme.text;
        ctx.fillText(line1, bx + 9, by + 16);
        ctx.font = body;
        ctx.fillStyle = theme.muted;
        ctx.fillText(line2, bx + 9, by + 31);
      }
      ctx.globalAlpha = 1;
    };
    const fly = (sx: number, sy: number) => {
      const v = unproject(sx, sy);
      if (!v) return;
      const now = performance.now();
      ripples.push({ v, t0: now, amp: 1 });
      if (ripples.length > 6) ripples.shift();
      const ang = Math.acos(Math.max(-1, Math.min(1, H[0] * v[0] + H[1] * v[1] + H[2] * v[2])));
      if (ang > 0.04) {
        flightNo = flightNo >= 999 ? 101 : flightNo + 1;
        flights.push({ v, t0: now, label: `FD ${flightNo}` });
        if (flights.length > 4) flights.shift();
      }
      if (reduced) draw(now);
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !visible || document.hidden) return;
      const dt = st.last ? Math.min(0.05, (now - st.last) / 1000) : 0.016;
      st.last = now;
      const lk = 1 - Math.exp(-dt / 0.09);
      lens.x += (lens.tx - lens.x) * lk;
      lens.y += (lens.ty - lens.y) * lk;
      lens.on += (lens.target - lens.on) * lk;
      if (!st.drag) {
        st.yaw += st.vy * dt;
        st.tilt += st.vt * dt;
        st.vy *= Math.pow(0.05, dt);
        st.vt *= Math.pow(0.05, dt);
        if (now - st.idle > 2500) st.yaw += dt * 0.08;
        st.tilt = Math.max(-0.9, Math.min(0.9, st.tilt + (18 * RAD - st.tilt) * Math.min(1, dt * 0.4)));
      }
      draw(now);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (reduced) return draw(performance.now());
      if (!raf && alive) {
        st.last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const onDown = (e: PointerEvent) => {
      down.x = e.clientX;
      down.y = e.clientY;
      down.t = performance.now();
      cv.setPointerCapture(e.pointerId);
      st.drag = true;
      st.px = e.clientX;
      st.py = e.clientY;
      st.vy = st.vt = 0;
      el.dataset.dragging = "";
    };
    const onMove = (e: PointerEvent) => {
      if (st.drag) {
        const r = Math.min(el.clientWidth, el.clientHeight) * 0.4;
        const dx = e.clientX - st.px,
          dy = e.clientY - st.py;
        st.px = e.clientX;
        st.py = e.clientY;
        st.yaw -= dx / r;
        st.tilt = Math.max(-0.9, Math.min(0.9, st.tilt + dy / r));
        st.vy = (-dx / r) * 30;
        st.vt = (dy / r) * 30;
        st.idle = performance.now();
        if (reduced) draw(performance.now());
        setHover(null);
        return;
      }
      const b = cv.getBoundingClientRect();
      const x = e.clientX - b.left,
        y = e.clientY - b.top;
      if (e.pointerType !== "touch") {
        if (lens.target === 0) {
          lens.x = x;
          lens.y = y;
        }
        lens.tx = x;
        lens.ty = y;
        lens.target = 1;
        lens.inside = Math.hypot(x - W / 2, y - Hh / 2) < Math.min(el.clientWidth, el.clientHeight) * 0.4;
        if (reduced) {
          lens.x = x;
          lens.y = y;
          lens.on = 1;
          draw(performance.now());
        }
      }
      const near = pins
        .filter((p) => p.front)
        .map((p) => ({ ...p, d: Math.hypot(p.x - x, p.y - y) }))
        .sort((a, b2) => a.d - b2.d)[0];
      setHover(near && near.d < 18 ? { p: near.p, x: near.x + cv.offsetLeft, y: near.y + cv.offsetTop } : null);
    };
    const onUp = () => {
      st.drag = false;
      st.idle = performance.now();
      delete el.dataset.dragging;
    };
    const onRelease = (e: PointerEvent) => {
      const wasDrag = st.drag;
      onUp();
      // a short press that barely moved is a click: fly there
      if (wasDrag && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6 && performance.now() - down.t < 450) {
        const b = cv.getBoundingClientRect();
        fly(e.clientX - b.left, e.clientY - b.top);
      }
    };
    const onLeave = () => {
      setHover(null);
      lens.target = 0;
      lens.inside = false;
      if (reduced) {
        lens.on = 0;
        draw(performance.now());
      }
    };
    cv.addEventListener("pointerdown", onDown);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerup", onRelease);
    cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("pointerleave", onLeave);
    const ro = new ResizeObserver(() => {
      size();
      draw(performance.now());
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
    });
    io.observe(el);
    const onVis = () => !document.hidden && start();
    document.addEventListener("visibilitychange", onVis);
    size();
    start();
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      cv.removeEventListener("pointerdown", onDown);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerup", onRelease);
      cv.removeEventListener("pointercancel", onUp);
      cv.removeEventListener("pointerleave", onLeave);
    };
  }, [hub, places, theme, motion]);

  return (
    <div
      ref={host}
      className={`rg ${className}`}
      style={{
        background: theme.ground,
        color: theme.text,
        ["--rg-muted" as string]: theme.muted,
        ["--rg-arc" as string]: theme.arc,
        ["--rg-ground" as string]: theme.ground,
        ...style,
      }}
    >
      <canvas
        ref={canvas}
        className="rg__canvas"
        role="img"
        aria-label={`A globe with ${places.length} flight routes from ${hub.name}`}
      />
      {hover && (
        <div className="rg__tip" style={{ left: hover.x, top: hover.y }} aria-hidden="true">
          <strong>{hover.p.name}</strong>
          {hover.p.note && (
            <span>
              {hover.p.note} from {hub.name}
            </span>
          )}
        </div>
      )}
      <ul className="rg__sr">
        {places.map((p) => (
          <li key={p.name}>
            {hub.name} to {p.name}
            {p.note ? `, ${p.note}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RouteGlobe;

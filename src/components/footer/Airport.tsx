"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import s from "./Footer.module.css";
import { Balloon, BannerPlane, Birds, Carts, Cloud, FuelTruck, INK, Jet, L2, L3, LeftField, OR, PaperPlane, Person, Plane, RightField, StuntPlane, Ufo, WHITE } from "./airport-parts";

/**
 * The footer airport (owner, 2026-12-07): flat and side-on, living behind most of the footer. A fixed strip of
 * ground along the bottom (runway, hangar, terminal, tower) and a layer of movers on top of it whose paths span
 * the whole footer: planes take off and land through the sky behind the links, a banner plane, a stunt plane
 * looping, a balloon, clouds, birds, a UFO now and then, and busy ground traffic.
 *
 * Every part is server-rendered at a resting spot, so without JavaScript or with reduced motion it is a still
 * picture. On screen, Web Animations move the parts with transform/opacity only, rebuilt on resize and paused
 * while the footer is off screen. Tap a plane: it hops. Hover or tap the tower: it talks.
 */

const GROUND = 46; // ground line, px above the footer's bottom edge
const RUNWAY = 26; // runway centre line, px above the bottom edge
const STRIP = 360; // height of the ground drawing (the tower is the tallest thing)
const PK = 0.7; // size of the planes that use the runway

const RADIO = [
  "FD 104, cleared for takeoff, runway 24",
  "FD 211, number one to land, watch the balloon",
  "Unknown flying saucer, you are not on my list",
  "Banner plane, nice message, keep it moving",
  "Stunt plane, please, not over the terminal",
  "Gate 1: one passenger still running",
  "Tower to all: coffee is ready",
];
const HOP = ["FD 2X, that was not a cleared departure", "Please keep all wheels on the ground", "Nice hop. Do not do it again"];

type Mover = { id: string; vb: string; w: number; h: number; pos: CSSProperties; body: ReactNode; hop?: boolean };
const MOVERS: Mover[] = [
  { id: "cloud1", vb: "-72 -32 144 50", w: 150, h: 52, pos: { left: "6%", top: "12%" }, body: <Cloud /> },
  { id: "cloud2", vb: "-72 -32 144 50", w: 110, h: 38, pos: { left: "46%", top: "36%" }, body: <Cloud /> },
  { id: "cloud3", vb: "-72 -32 144 50", w: 190, h: 66, pos: { left: "72%", top: "58%" }, body: <Cloud /> },
  { id: "jet", vb: "-250 -20 290 40", w: 290, h: 40, pos: { left: "62%", top: "5%" }, body: <Jet /> },
  { id: "banner", vb: "-50 -25 390 50", w: 390, h: 50, pos: { left: "26%", top: "22%" }, body: <BannerPlane /> },
  { id: "balloon", vb: "-42 -62 84 112", w: 63, h: 84, pos: { left: "86%", top: "28%" }, body: <Balloon /> },
  { id: "birds", vb: "-10 -21 54 42", w: 54, h: 42, pos: { left: "58%", top: "30%" }, body: <Birds /> },
  { id: "stunt", vb: "-36 -16 72 32", w: 72, h: 32, pos: { left: "48%", top: "44%" }, body: <StuntPlane /> },
  { id: "paper", vb: "-22 -10 44 20", w: 44, h: 20, pos: { left: "34%", top: "64%" }, body: <PaperPlane /> },
  { id: "ufo", vb: "-48 -20 96 172", w: 96, h: 172, pos: { left: "40%", top: "8%", opacity: 0 }, body: <Ufo /> },
  { id: "arr", vb: "-115 -45 230 90", w: 230 * PK, h: 90 * PK, pos: { left: "58%", top: "2%" }, body: <Plane />, hop: true },
  { id: "dep", vb: "-115 -45 230 90", w: 230 * PK, h: 90 * PK, pos: { left: "8%", bottom: RUNWAY + 23.5 * PK - 45 * PK }, body: <Plane />, hop: true },
  { id: "carts", vb: "-162 -34 184 36", w: 184, h: 36, pos: { left: "26%", bottom: GROUND - 2 }, body: <Carts /> },
  { id: "truck", vb: "-50 -32 96 34", w: 96, h: 34, pos: { left: "50%", bottom: GROUND - 2 }, body: <FuelTruck /> },
  { id: "runner", vb: "-16 -24 32 26", w: 32, h: 26, pos: { left: "18%", bottom: GROUND - 2 }, body: <Person color={OR} bag /> },
];
const SKY = new Set(["cloud1", "cloud2", "cloud3", "banner", "balloon", "birds", "stunt", "paper", "ufo"]);

type Key = { t: number; x: number; y: number; r?: number; o?: number; sx?: number; e?: string };

export default function Airport() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = <T extends Element = SVGElement>(sel: string) => root.querySelector<T>(sel);
    const qa = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));
    let anims: Animation[] = [];
    let visible = false;
    const loop = (el: Element | null, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
      if (!el) return;
      const a = el.animate(frames, { iterations: Infinity, ...opts });
      anims.push(a);
      if (!visible || document.hidden) a.pause();
    };
    const fillBox = (el: SVGElement | null, origin: string) => {
      if (!el) return;
      el.style.transformBox = "fill-box";
      el.style.transformOrigin = origin;
    };

    /** moves a mover's centre through absolute points; rotation follows the path unless given */
    const fly = (id: string, keys: Key[], duration: number, opts: KeyframeAnimationOptions = {}) => {
      const el = q<SVGSVGElement>(`[data-m="${id}"]`);
      if (!el) return;
      const lr = root.getBoundingClientRect();
      const er = el.getBoundingClientRect();
      const bx = er.left - lr.left + er.width / 2;
      const by = er.top - lr.top + er.height / 2;
      let prev = 0;
      const frames = keys.map((k, i) => {
        let r = k.r;
        if (r === undefined) {
          const a = keys[Math.min(i + 1, keys.length - 1)];
          const b = keys[Math.max(i - 1, 0)];
          r = (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI;
        }
        while (r - prev > 180) r -= 360; // unwrap, so a loop turns the right way
        while (r - prev < -180) r += 360;
        prev = r;
        return {
          offset: k.t,
          transform: `translate(${(k.x - bx).toFixed(1)}px, ${(k.y - by).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scaleX(${k.sx ?? 1})`,
          opacity: k.o ?? 1,
          easing: k.e ?? "linear",
        };
      });
      loop(el, frames, { duration, ...opts });
    };
    /** n + 1 points along a quadratic curve between offsets t0 and t1; ease > 1 speeds up, < 1 slows down */
    const curve = (t0: number, t1: number, a: number[], c: number[], b: number[], n: number, ease = 1, extra: Partial<Key> = {}): Key[] =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = i / n;
        const p = ease >= 1 ? u ** ease : 1 - (1 - u) ** (1 / ease);
        const x = (1 - p) ** 2 * a[0] + 2 * (1 - p) * p * c[0] + p * p * b[0];
        const y = (1 - p) ** 2 * a[1] + 2 * (1 - p) * p * c[1] + p * p * b[1];
        return { t: t0 + (t1 - t0) * u, x, y, ...extra };
      });
    const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

    const build = () => {
      anims.forEach((a) => a.cancel());
      anims = [];
      const W = root.clientWidth;
      const H = root.clientHeight;
      const ground = H - GROUND;
      const onRunway = H - RUNWAY - 23.5 * PK;

      // ---------- runway: one leaves, one arrives, 26 s ----------
      const LIFT = [W * 0.46, onRunway];
      fly(
        "dep",
        [
          { t: 0, x: -140, y: onRunway, r: 0, o: 0 },
          ...curve(0.01, 0.3, [-140, onRunway], mid([-140, onRunway], LIFT), LIFT, 8, 2, { r: 0 }),
          // climbs out at no more than about 25° however narrow the screen
          ...curve(0.3, 0.5, LIFT, [W * 0.8, onRunway - 20], [W + 200, Math.max(H * 0.04, onRunway - (W * 0.54 + 200) * 0.5)], 10).slice(1),
          { t: 0.52, x: W + 260, y: Math.max(H * 0.02, onRunway - (W * 0.54 + 260) * 0.5), r: -14, o: 0 },
          { t: 1, x: W + 260, y: Math.max(H * 0.02, onRunway - (W * 0.54 + 260) * 0.5), r: -14, o: 0 },
        ],
        26000,
      );
      const TOUCH = [W * 0.32, onRunway];
      const STOP = [W * 0.66, onRunway];
      fly(
        "arr",
        [
          { t: 0, x: -220, y: H * 0.1, r: 6, o: 0 },
          { t: 0.5, x: -220, y: H * 0.1, r: 6, o: 0 },
          { t: 0.51, x: -200, y: H * 0.11, r: 6 },
          { t: 0.7, x: TOUCH[0] - 60, y: onRunway - 8, r: -4 },
          ...curve(0.73, 0.94, TOUCH, mid(TOUCH, STOP), STOP, 6, 0.5, { r: 0 }),
          { t: 0.98, x: STOP[0], y: STOP[1], r: 0, o: 0 },
          { t: 1, x: STOP[0], y: STOP[1], r: 0, o: 0 },
        ],
        26000,
      );

      // ---------- the sky ----------
      fly("jet", [{ t: 0, x: -200, y: H * 0.07, r: -1 }, { t: 1, x: W + 220, y: H * 0.03, r: -1 }], 21000, { delay: -6000 });
      fly(
        "banner",
        Array.from({ length: 9 }, (_, i) => ({ t: i / 8, x: W + 240 - ((W + 680) * i) / 8, y: H * 0.22 + Math.sin(i * 1.4) * 8, r: 0 })),
        36000,
        { delay: -9000 },
      );
      {
        // the stunt plane: in from the left, one full loop, out to the right, then a long rest
        const y0 = H * 0.42;
        const cx = W * 0.42;
        const R = Math.min(80, H * 0.08);
        const loopPts: Key[] = Array.from({ length: 17 }, (_, i) => {
          const f = (i / 16) * Math.PI * 2;
          return { t: 0.3 + 0.25 * (i / 16), x: cx + R * Math.sin(f), y: y0 - R + R * Math.cos(f) };
        });
        fly(
          "stunt",
          [
            { t: 0, x: -80, y: y0, r: 0, o: 0 },
            { t: 0.05, x: -60, y: y0, r: 0 },
            { t: 0.3, x: cx, y: y0, r: 0 },
            ...loopPts.slice(1),
            { t: 0.75, x: W + 100, y: y0 - 30 },
            { t: 0.76, x: W + 100, y: y0 - 30, o: 0 },
            { t: 1, x: W + 100, y: y0 - 30, o: 0 },
          ],
          22000,
          { delay: -4000 },
        );
      }
      fly(
        "balloon",
        [
          { t: 0, x: W * 0.06, y: H * 0.66, r: 0, e: "ease-in-out" },
          { t: 0.5, x: W * 0.5, y: H * 0.36, r: 0, e: "ease-in-out" },
          { t: 1, x: W * 0.94, y: H * 0.14, r: 0 },
        ],
        90000,
        { direction: "alternate", delay: -30000 },
      );
      (
        [
          ["cloud1", 0.12, 80000, -20000],
          ["cloud2", 0.36, 110000, -70000],
          ["cloud3", 0.58, 140000, -40000],
        ] as const
      ).forEach(([id, y, d, delay]) => fly(id, [{ t: 0, x: -200, y: H * y, r: 0 }, { t: 1, x: W + 220, y: H * y, r: 0 }], d, { delay }));
      fly("birds", [{ t: 0, x: W + 60, y: H * 0.33, r: 0 }, { t: 1, x: -120, y: H * 0.28, r: 0 }], 19000, { delay: -5000 });
      fly(
        "paper",
        [
          ...Array.from({ length: 13 }, (_, i) => ({ t: (i / 12) * 0.6, x: -40 + ((W + 80) * i) / 12, y: H * 0.62 + Math.sin(i * 1.1) * 22 })),
          { t: 0.61, x: W + 60, y: H * 0.62, r: 0, o: 0 },
          { t: 1, x: W + 60, y: H * 0.62, r: 0, o: 0 },
        ],
        30000,
        { delay: -2000 },
      );
      {
        // a UFO drops in over the apron, has a look with its beam, and leaves in a hurry
        const hx = W * 0.44;
        const hy = ground - 160;
        fly(
          "ufo",
          [
            { t: 0, x: W + 120, y: H * 0.08, r: 0, o: 0 },
            { t: 0.62, x: W + 120, y: H * 0.08, r: 0, o: 0 },
            { t: 0.63, x: W + 100, y: H * 0.1, r: -8, o: 1 },
            { t: 0.68, x: hx, y: hy, r: 0, e: "ease-in-out" },
            { t: 0.74, x: hx + 14, y: hy - 6, r: 3 },
            { t: 0.79, x: hx, y: hy, r: 0 },
            { t: 0.82, x: -140, y: H * 0.04, r: 10 },
            { t: 0.83, x: -140, y: H * 0.04, r: 0, o: 0 },
            { t: 1, x: -140, y: H * 0.04, r: 0, o: 0 },
          ],
          46000,
          { delay: -20000 },
        );
        loop(
          q("[data-beam]"),
          [{ opacity: 0 }, { opacity: 0, offset: 0.69 }, { opacity: 0.22, offset: 0.7 }, { opacity: 0.12, offset: 0.74 }, { opacity: 0.22, offset: 0.78 }, { opacity: 0, offset: 0.79 }, { opacity: 0 }],
          { duration: 46000, delay: -20000 },
        );
      }

      // ---------- the ground ----------
      const footY = ground - 11; // the runner's centre with feet on the ground line
      fly(
        "runner",
        [
          { t: 0, x: -30, y: footY, r: 0, o: 0 },
          { t: 0.02, x: -20, y: footY, r: 0 },
          { t: 0.42, x: W * 0.3, y: footY, r: 0 },
          { t: 0.45, x: W * 0.32, y: footY + 4, r: 80, e: "ease-out" }, // trips
          { t: 0.5, x: W * 0.32, y: footY + 4, r: 80 },
          { t: 0.53, x: W * 0.33, y: footY, r: 0 },
          { t: 0.95, x: W * 0.66, y: footY, r: 0 },
          { t: 0.97, x: W * 0.67, y: footY, r: 0, o: 0 },
          { t: 1, x: W * 0.67, y: footY, r: 0, o: 0 },
        ],
        17000,
      );
      fly("carts", [{ t: 0, x: W * 0.1, y: ground - 16, r: 0 }, { t: 1, x: W * 0.4, y: ground - 16, r: 0 }], 16000, { direction: "alternate", easing: "ease-in-out" });
      const bag = q("[data-bag]");
      fillBox(bag, "50% 50%");
      loop(
        bag,
        [
          { transform: "translate(0,0) rotate(0deg)" },
          { transform: "translate(0,0) rotate(0deg)", offset: 0.8 },
          { transform: "translate(6px,-46px) rotate(200deg)", offset: 0.9, easing: "ease-in" },
          { transform: "translate(0,0) rotate(360deg)" },
        ],
        { duration: 6000 },
      );
      loop(q("[data-dog]"), [{ transform: "translateY(0)" }, { transform: "translateY(-3px)" }], { duration: 180, direction: "alternate" });
      fly(
        "truck",
        [
          { t: 0, x: W * 0.62, y: ground - 16, r: 0, sx: -1, o: 0 },
          { t: 0.04, x: W * 0.6, y: ground - 16, r: 0, sx: -1 },
          { t: 0.92, x: W * 0.06, y: ground - 16, r: 0, sx: -1 },
          { t: 0.96, x: W * 0.04, y: ground - 16, r: 0, sx: -1, o: 0 },
          { t: 1, x: W * 0.04, y: ground - 16, r: 0, sx: -1, o: 0 },
        ],
        28000,
        { delay: -8000 },
      );

      // ---------- small things that never stop ----------
      qa("[data-step]").forEach((el, i) =>
        loop(el, [{ transform: "translateY(0)" }, { transform: "translateY(-1.6px)" }], { duration: el.closest('[data-m="runner"]') ? 130 : 340, delay: -i * 80, direction: "alternate" }),
      );
      qa("[data-wing]").forEach((el, i) => {
        fillBox(el, "50% 50%");
        loop(el, [{ transform: "scaleY(1)" }, { transform: "scaleY(-0.5)" }], { duration: 260, delay: -i * 60, direction: "alternate" });
      });
      const prop = q("[data-prop]");
      fillBox(prop, "50% 50%");
      loop(prop, [{ transform: "scaleY(1)" }, { transform: "scaleY(0.1)" }], { duration: 90, direction: "alternate" });
      const sock = q("[data-sock]");
      fillBox(sock, "0% 50%");
      loop(sock, [{ transform: "skewY(-4deg) scaleX(0.9)" }, { transform: "skewY(5deg) scaleX(1)" }], { duration: 1200, easing: "ease-in-out", direction: "alternate" });
      loop(q("[data-lamp]"), [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0.15, offset: 0.55 }, { opacity: 0.15 }], { duration: 1400 });
      loop(q("[data-flash]"), [{ opacity: 1 }, { opacity: 0.1 }], { duration: 500, direction: "alternate" });
      const radar = q("[data-radar]");
      fillBox(radar, "50% 50%");
      loop(radar, [{ transform: "scaleX(1)" }, { transform: "scaleX(0.1)" }, { transform: "scaleX(1)" }], { duration: 1800 });
      loop(q("[data-lights]"), [{ opacity: 1 }, { opacity: 0.25 }], { duration: 700, direction: "alternate" });
      qa("[data-wand]").forEach((el) => {
        const left = el.getAttribute("data-wand") === "l";
        fillBox(el, left ? "100% 100%" : "0% 100%");
        loop(el, [{ transform: "rotate(0deg)" }, { transform: `rotate(${left ? 50 : -50}deg)` }], { duration: 520, direction: "alternate", easing: "ease-in-out" });
      });
      qa("[data-win]").forEach((el, i) =>
        loop(el, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 0.85, offset: 0.43 }, { opacity: 0.85, offset: 0.8 }, { opacity: 0, offset: 0.83 }, { opacity: 0 }], {
          duration: 6000 + i * 2100,
          delay: -i * 1500,
        }),
      );
    };

    if (!reduce) build();

    // ---------- the tower talks ----------
    const radio = q("[data-radio]");
    const radioText = q<SVGTextElement>("[data-radio-text]");
    const box = q("[data-radio-box]");
    let line = 0;
    let hideT: ReturnType<typeof setTimeout> | undefined;
    const say = (text: string) => {
      if (!radio || !radioText) return;
      radioText.textContent = text;
      const tip = Number(radioText.getAttribute("x"));
      if (box) {
        const w = radioText.getComputedTextLength() + 24;
        box.setAttribute("x", String(tip + 12 - w));
        box.setAttribute("width", String(w));
      }
      clearTimeout(hideT);
      if (reduce) radio.setAttribute("opacity", "1");
      else radio.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 220, fill: "forwards", easing: "ease-out" });
      hideT = setTimeout(() => {
        if (reduce) radio.setAttribute("opacity", "0");
        else radio.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      }, 2800);
    };
    const tower = q("[data-tower]");
    const talk = () => say(RADIO[line++ % RADIO.length]);
    tower?.addEventListener("pointerenter", talk);
    tower?.addEventListener("click", talk);

    // ---------- tap a plane and it hops ----------
    let hops = 0;
    const hoppers = qa("[data-park], [data-hop]");
    const onHop = (e: Event) => {
      const body = (e.currentTarget as Element).querySelector<SVGElement>("[data-b]");
      if (!body || reduce) return;
      fillBox(body, "50% 50%");
      body.animate(
        [
          { transform: "translateY(0) rotate(0deg)" },
          { transform: "translateY(-30px) rotate(-10deg)", offset: 0.45, easing: "ease-in" },
          { transform: "translateY(0) rotate(0deg)", offset: 0.85 },
          { transform: "translateY(-4px) rotate(0deg)", offset: 0.92 },
          { transform: "translateY(0) rotate(0deg)" },
        ],
        { duration: 760, easing: "ease-out" },
      );
      say(HOP[hops++ % HOP.length]);
    };
    hoppers.forEach((el) => el.addEventListener("click", onHop));

    // ---------- run only while visible; rebuild when the footer changes size ----------
    const sync = () => anims.forEach((a) => (visible && !document.hidden ? a.play() : a.pause()));
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(root);
    document.addEventListener("visibilitychange", sync);
    let rt: ReturnType<typeof setTimeout> | undefined;
    let lastW = root.clientWidth;
    let lastH = root.clientHeight;
    const ro = new ResizeObserver(() => {
      if (reduce || (root.clientWidth === lastW && Math.abs(root.clientHeight - lastH) < 40)) return;
      lastW = root.clientWidth;
      lastH = root.clientHeight;
      clearTimeout(rt);
      rt = setTimeout(() => {
        build();
        sync();
      }, 200);
    });
    ro.observe(root);

    return () => {
      io.disconnect();
      ro.disconnect();
      clearTimeout(rt);
      clearTimeout(hideT);
      document.removeEventListener("visibilitychange", sync);
      tower?.removeEventListener("pointerenter", talk);
      tower?.removeEventListener("click", talk);
      hoppers.forEach((el) => el.removeEventListener("click", onHop));
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <div ref={host} className={s.airport} aria-hidden="true">
      <svg className={s.ground} height={STRIP} width="100%">
        <rect x="0" y={STRIP - RUNWAY - 12} width="100%" height={24} fill={L2} />
        <line x1="0" x2="100%" y1={STRIP - RUNWAY} y2={STRIP - RUNWAY} stroke={WHITE} strokeWidth={2.4} strokeDasharray="22 16" />
        <line data-lights x1="8" x2="100%" y1={STRIP - RUNWAY - 14} y2={STRIP - RUNWAY - 14} stroke={OR} strokeWidth={3} strokeDasharray="0 64" strokeLinecap="round" />
        <line x1="0" x2="100%" y1={STRIP - GROUND} y2={STRIP - GROUND} stroke={L3} strokeWidth={1.2} />
        <line x1="0" x2="100%" y1={STRIP - RUNWAY + 12} y2={STRIP - RUNWAY + 12} stroke={INK} strokeOpacity={0.12} />
        <svg x="0" y="100%" overflow="visible" className={s.leftField}>
          <LeftField ground={GROUND} />
        </svg>
        <svg x="100%" y="100%" overflow="visible">
          <g className={s.rightField}>
            <RightField ground={GROUND} />
          </g>
        </svg>
      </svg>
      {/* sky traffic sits faint behind the words; the jet, the airliners and the ground crew stay bold */}
      <div className={s.sky}>
        {MOVERS.filter((m) => SKY.has(m.id)).map((m) => (
          <svg key={m.id} data-m={m.id} className={s.mover} viewBox={m.vb} width={m.w} height={m.h} style={m.pos} overflow="visible">
            {m.body}
          </svg>
        ))}
      </div>
      {MOVERS.filter((m) => !SKY.has(m.id)).map((m) =>
        m.hop ? (
          <svg key={m.id} data-m={m.id} data-hop="" data-cursor-label="Hop" className={`${s.mover} ${s.tap} cursor-target`} viewBox={m.vb} width={m.w} height={m.h} style={m.pos} overflow="visible">
            <g data-b>{m.body}</g>
          </svg>
        ) : (
          <svg key={m.id} data-m={m.id} className={s.mover} viewBox={m.vb} width={m.w} height={m.h} style={m.pos} overflow="visible">
            {m.body}
          </svg>
        ),
      )}
    </div>
  );
}

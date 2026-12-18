"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  type AnimationPlaybackControls,
} from "motion/react";
import { routeSteps, type RouteStep } from "@/lib/site";
import { haltGlide } from "@/lib/smooth";
import { SectionHead } from "../ui";
import ChartSvg from "./ChartSvg";
import { P, PLANE_D, VB_H, VB_W, clamp, measureFracs, seg } from "./geometry";
import s from "./RouteMap.module.css";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const N = routeSteps.length;
const pad = (n: number) => String(n).padStart(2, "0");
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* ---------- shared bits ---------- */

/** Scroll the window with Motion (CSS smooth scroll is turned off for each frame). */
function scrollWindowTo(y: number, duration: number, done?: () => void): AnimationPlaybackControls {
  haltGlide(); // stop a smooth-scroll glide first, or the two pull the page in different directions
  return animate(window.scrollY, y, {
    duration,
    ease: EASE,
    onUpdate: (v) => window.scrollTo({ top: v, behavior: "instant" }),
    onComplete: done,
  });
}

function Extra({ step }: { step: RouteStep }) {
  return (
    <>
      <p className={s.extra}>
        <b>You get:</b>
        {step.youGet}
      </p>
      {step.inHangar && (
        <p className={s.extra}>
          <b>In Hangar:</b>
          {step.inHangar}
        </p>
      )}
    </>
  );
}

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

/* ---------- desktop: pinned, scroll-scrubbed chart ---------- */

function DeskRoute() {
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const flownRef = useRef<SVGPathElement>(null);
  const trailRef = useRef<SVGPathElement>(null);
  const gradRef = useRef<SVGLinearGradientElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const shadowRef = useRef<SVGEllipseElement>(null);
  const contoursRef = useRef<SVGGElement>(null);
  const gridRef = useRef<SVGGElement>(null);
  const drawRef = useRef<SVGPathElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const hdgRef = useRef<SVGTextElement>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const fracs = useRef(P.map((_, i) => i / (N - 1)));
  const len = useRef(1);
  const stepRef = useRef(0);
  const last = useRef({ x: 0, y: 0, a: 0, f: 0, has: false });
  const scrollCtl = useRef<AnimationPlaybackControls | null>(null);
  const programmatic = useRef(false);
  const lastScrollAt = useRef(0);

  const [step, setStep] = useState(0);
  const [pinged, setPinged] = useState<number[]>([]);
  // 0 = route not drawn, 1 = waypoints in, 2 = plane parked. DeskRoute mounts on the client only.
  const [intro, setIntro] = useState<0 | 1 | 2>(() => {
    try {
      return sessionStorage.getItem("fd-route-intro") === "1" ? 2 : 0;
    } catch {
      return 0;
    }
  });
  const introDone = useRef(intro === 2);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  const target = useMotionValue(0);
  const flown = useSpring(target, { stiffness: 120, damping: 30, mass: 0.4 });
  const bankRaw = useMotionValue(0);
  const bank = useSpring(bankRaw, { stiffness: 180, damping: 22 });

  /** Equal scroll distance per step: progress i/6 parks the plane exactly on waypoint i. */
  const toFrac = useCallback((p: number) => {
    const x = clamp(p, 0, 1) * (N - 1);
    const i = Math.min(N - 2, Math.floor(x));
    const f = fracs.current;
    return f[i] + (f[i + 1] - f[i]) * (x - i);
  }, []);

  /** Writes plane, shadow, flown line and contrail straight to SVG attributes (no React render). */
  const writePlane = useCallback(() => {
    const { x, y, a, f } = last.current;
    planeRef.current?.setAttribute(
      "transform",
      `translate(${x.toFixed(1)} ${(y - 60).toFixed(1)}) rotate(${a.toFixed(1)}) skewX(${bank.get().toFixed(2)}) translate(-12 -12)`,
    );
    // The plane climbs from FL050 to FL350, so its ground shadow drifts further away as it goes.
    const sh = shadowRef.current;
    if (sh) {
      sh.setAttribute("cx", (x + 6 + 18 * f).toFixed(1));
      sh.setAttribute("cy", (y - 60 + 14 + 36 * f).toFixed(1));
    }
  }, [bank]);

  const place = useCallback(
    (f: number) => {
      const path = routeRef.current;
      if (!path) return;
      const L = len.current;
      const at = (t: number) => path.getPointAtLength(clamp(t, 0, 1) * L);
      const pt = at(f);
      const p0 = path.getPointAtLength(clamp(f * L - 0.5, 0, L));
      const p1 = path.getPointAtLength(clamp(f * L + 0.5, 0, L));
      const a = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI + 90;
      if (last.current.has) bankRaw.set(clamp((a - last.current.a) * 6, -12, 12));
      last.current = { x: pt.x, y: pt.y, a, f, has: true };
      writePlane();
      // the chart's compass reads the same heading
      needleRef.current?.setAttribute("transform", `rotate(${a.toFixed(1)} 100 88)`);
      if (hdgRef.current) hdgRef.current.textContent = `HDG ${String(Math.round((a + 360) % 360)).padStart(3, "0")}°`;

      flownRef.current?.setAttribute("stroke-dashoffset", String(1 - f));
      const tail = Math.min(0.08, f);
      trailRef.current?.setAttribute("stroke-dasharray", `${tail} 2`);
      trailRef.current?.setAttribute("stroke-dashoffset", String(-(f - tail)));
      const g = gradRef.current;
      if (g) {
        const t0 = at(f - tail);
        g.setAttribute("x1", t0.x.toFixed(1));
        g.setAttribute("y1", t0.y.toFixed(1));
        g.setAttribute("x2", (pt.x + 0.01).toFixed(1));
        g.setAttribute("y2", pt.y.toFixed(1));
      }

      // Current step = the last waypoint the plane has actually passed. React only renders on change.
      let st = 0;
      for (let i = 0; i < N; i++) if (fracs.current[i] <= f + 0.002) st = i;
      if (st !== stepRef.current) {
        const prev = stepRef.current;
        stepRef.current = st;
        setStep(st);
        if (st > prev) setPinged((pg) => Array.from(new Set([...pg, ...Array.from({ length: st - prev }, (_, k) => prev + 1 + k)])));
      }
    },
    [bankRaw, writePlane],
  );

  useMotionValueEvent(scrollYProgress, "change", (p) => target.set(toFrac(p)));
  useMotionValueEvent(flown, "change", place);
  useMotionValueEvent(bank, "change", writePlane);

  // Measure the real path once (and on resize), then park the plane where the scroll says.
  useIso(() => {
    const measure = () => {
      fracs.current = measureFracs();
      len.current = routeRef.current?.getTotalLength() || 1;
      const t = toFrac(scrollYProgress.get());
      target.set(t);
      flown.jump(t);
      place(t);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [flown, place, scrollYProgress, target, toFrac]);

  // First view: draw the planned route, fade in waypoints (60ms stagger), then park the plane. Once per visit.
  useEffect(() => {
    if (introDone.current) return;
    drawRef.current?.setAttribute("stroke-dashoffset", "1");
    const card = cardRef.current;
    if (!card) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const m = drawRef.current;
        // the path draws itself slowly (an even, unhurried line), then the waypoints light up in order
        if (m) animate(1, 0, { duration: 1.8, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => m.setAttribute("stroke-dashoffset", String(v)) });
        timers.push(setTimeout(() => setIntro(1), 1500));
        timers.push(setTimeout(() => setIntro(2), 1500 + N * 110 + 300));
        try {
          sessionStorage.setItem("fd-route-intro", "1");
        } catch {}
      },
      { threshold: 0.3 },
    );
    io.observe(card);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  // Scroll position of waypoint i inside the pinned track.
  const yFor = (i: number) => {
    const el = trackRef.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    return top + ((el.offsetHeight - window.innerHeight) * i) / (N - 1);
  };
  const goTo = (i: number) => {
    scrollCtl.current?.stop();
    programmatic.current = true;
    const dist = Math.abs(i - stepRef.current);
    scrollCtl.current = scrollWindowTo(yFor(i), 0.5 + 0.12 * dist, () => {
      programmatic.current = false;
    });
  };

  // Gentle snapping: when scrolling stops inside the track, ease to the nearest waypoint in 0.4s.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let touching = false;
    const cancel = () => {
      scrollCtl.current?.stop();
      programmatic.current = false;
    };
    const onScroll = () => {
      lastScrollAt.current = performance.now();
      if (programmatic.current) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (touching || programmatic.current) return;
        const p = scrollYProgress.get();
        if (p <= 0.001 || p >= 0.999) return;
        const i = Math.round(p * (N - 1));
        const el = trackRef.current;
        if (!el) return;
        const range = el.offsetHeight - window.innerHeight;
        if (Math.abs(p - i / (N - 1)) * range < 2) return;
        programmatic.current = true;
        scrollCtl.current = scrollWindowTo(yFor(i), 0.4, () => {
          programmatic.current = false;
        });
      }, 160);
    };
    const onTouchStart = () => {
      touching = true;
      cancel();
    };
    const onTouchEnd = () => {
      touching = false;
      onScroll();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [scrollYProgress]);

  // Pointer parallax (desktop mouse only): contours ±4px, grid ±2px, route still. Paused while scrolling.
  const onPointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || performance.now() - lastScrollAt.current < 200) return;
    const r = cardRef.current!.getBoundingClientRect();
    const k = VB_W / r.width; // px → viewBox units
    const nx = (e.clientX - r.left) / r.width - 0.5;
    const ny = (e.clientY - r.top) / r.height - 0.5;
    contoursRef.current?.setAttribute("transform", `translate(${(nx * 8 * k).toFixed(1)} ${(ny * 8 * k).toFixed(1)})`);
    gridRef.current?.setAttribute("transform", `translate(${(nx * 4 * k).toFixed(1)} ${(ny * 4 * k).toFixed(1)})`);
  };
  const onPointerLeave = () => {
    contoursRef.current?.setAttribute("transform", "");
    gridRef.current?.setAttribute("transform", "");
  };

  // Roving tabindex across the waypoints: ←/→ (↑/↓), Home/End.
  const onGroupKey = (e: React.KeyboardEvent) => {
    let i = -1;
    const cur = stepRef.current;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") i = Math.min(N - 1, cur + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") i = Math.max(0, cur - 1);
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = N - 1;
    if (i < 0) return;
    e.preventDefault();
    btnRefs.current[i]?.focus({ preventScroll: true });
    goTo(i);
  };

  return (
    <div ref={trackRef} className={s.track}>
      <div className={s.sticky}>
        <div ref={cardRef} className={s.card} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
          <div className={s.bar}>
            <span>Route FD-001 · Idea → Launch</span>
            <span className={s.barMid}>7 waypoints, clear skies</span>
            <b>
              Waypoint {pad(step + 1)} / {pad(N)}
            </b>
          </div>

          <div className={s.map}>
            <ChartSvg
              mode="live"
              idPrefix="desk"
              breathe={step >= 5}
              refs={{
                route: routeRef,
                flown: flownRef,
                trail: trailRef,
                trailGrad: gradRef,
                plane: planeRef,
                shadow: shadowRef,
                contours: contoursRef,
                grid: gridRef,
                drawMask: drawRef,
                needle: needleRef,
                hdg: hdgRef,
              }}
            />
            <div role="group" aria-label="Flight route waypoints" data-own-arrows onKeyDown={onGroupKey}>
              {routeSteps.map((w, i) => {
                const state = i < step ? s.done : i === step ? s.cur : "";
                return (
                  <button
                    key={w.code}
                    ref={(el) => {
                      btnRefs.current[i] = el;
                    }}
                    type="button"
                    className={`${s.wp} ${state} cursor-target`}
                    style={{
                      left: `${(P[i][0] / VB_W) * 100}%`,
                      top: `${(P[i][1] / VB_H) * 100}%`,
                      opacity: intro >= 1 ? 1 : 0,
                      transitionDelay: intro === 1 ? `${i * 60}ms` : "0ms",
                    }}
                    tabIndex={i === step ? 0 : -1}
                    aria-current={i === step ? "step" : undefined}
                    data-cursor-label={w.name}
                    onClick={() => goTo(i)}
                  >
                    <span className="sr-only">Waypoint </span>
                    <span className={s.disc}>
                      {pad(i + 1)}
                      {pinged.includes(i) && <span key={`p${i}`} className={s.ping} aria-hidden="true" />}
                    </span>
                    <span className={s.chip}>
                      <small>{w.code}</small>
                      <span>{w.name}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          {/* The whole process in order, for screen readers (on phones this list is the layout). */}
          <ol className="sr-only" aria-label="How a project flies">
            {routeSteps.map((w, i) => (
              <li key={w.code}>
                Waypoint {pad(i + 1)}, {w.code}, {w.name}. {w.text} You get: {w.youGet}.
                {w.inHangar ? ` In Hangar: ${w.inHangar}.` : ""}
              </li>
            ))}
          </ol>

          <div className={s.detail} aria-live="polite">
            {/* Every waypoint's text sits in the same grid cell, so the panel is always as tall as the
                longest one and never changes height as the plane moves. Only the current one shows. */}
            <div className="grid min-w-0">
              {routeSteps.map((w, i) => {
                const on = i === step;
                return (
                  <motion.div
                    key={w.code}
                    initial={false}
                    animate={
                      on
                        ? { opacity: 1, y: 0, visibility: "visible" }
                        : { opacity: 0, y: i < step ? -8 : 12, transitionEnd: { visibility: "hidden" } }
                    }
                    transition={{ duration: 0.35, ease: EASE, delay: on ? 0.1 : 0 }}
                    className="flex gap-6 [grid-area:1/1]"
                    aria-hidden={!on}
                  >
                    <span className={s.num}>{pad(i + 1)}</span>
                    <div className="min-w-0">
                      <span className={s.small}>Waypoint {w.code}</span>
                      <h3 className="mt-1 text-[24px] font-medium tracking-[-0.02em] sm:text-[28px]">{w.name}</h3>
                      <p className={`${s.desc} mt-2`}>{w.text}</p>
                      <Extra step={w} />
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <div>
              <div className={s.bars} aria-hidden="true">
                {routeSteps.map((w, i) => (
                  <span key={w.code} className={i < step ? s.barDone : i === step ? s.barCur : ""} />
                ))}
              </div>
              <span className={`${s.small} mt-3 block`}>
                Step {pad(step + 1)} of {pad(N)}
              </span>
              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  aria-label="Previous waypoint"
                  className="cursor-target grid size-[52px] shrink-0 place-items-center rounded-full border border-[#e1e4e6] bg-canvas hover:border-ink"
                  onClick={() => goTo((step - 1 + N) % N)}
                >
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
                    <path d="M19 12H5M11 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="cursor-target group flex h-[52px] flex-1 items-center justify-between rounded-full bg-ink pl-6 pr-2 text-[15px] font-semibold text-white"
                  onClick={() => goTo((step + 1) % N)}
                >
                  Next waypoint
                  <span className="grid size-[36px] place-items-center rounded-full bg-orange transition-transform group-hover:translate-x-0.5">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden="true">
                      <path d="M5 12h14M13 6l6 6-6 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PlaneVisibility planeRef={planeRef} shadowRef={shadowRef} on={intro >= 2} />
    </div>
  );
}

/** Shows the plane and its shadow once the intro has parked it. */
function PlaneVisibility({
  planeRef,
  shadowRef,
  on,
}: {
  planeRef: React.RefObject<SVGGElement | null>;
  shadowRef: React.RefObject<SVGEllipseElement | null>;
  on: boolean;
}) {
  useEffect(() => {
    for (const el of [planeRef.current, shadowRef.current]) {
      if (!el) continue;
      el.style.transition = "opacity .4s cubic-bezier(.2,.8,.2,1)";
      el.style.opacity = on ? "1" : "0";
    }
  }, [on, planeRef, shadowRef]);
  return null;
}

/* ---------- phones: vertical route, detail text inside each row ---------- */

function PhoneRoute() {
  const listRef = useRef<HTMLOListElement>(null);
  const discRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pathRef = useRef<SVGPathElement>(null);
  const flownRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const geo = useRef<{ pts: [number, number][]; fracs: number[]; len: number }>({ pts: [], fracs: [], len: 1 });
  const stepRef = useRef(0);
  const scrollCtl = useRef<AnimationPlaybackControls | null>(null);
  const [d, setD] = useState("");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [step, setStep] = useState(0);

  const { scrollY } = useScroll();
  const target = useMotionValue(0);
  const flown = useSpring(target, { stiffness: 120, damping: 30, mass: 0.4 });

  const line = () => window.innerHeight * 0.55;

  /** Route fraction for the current scroll: where the 55% viewport line crosses the route. */
  const fracFromScroll = useCallback(() => {
    const list = listRef.current;
    const { pts, fracs } = geo.current;
    if (!list || pts.length < 2) return 0;
    const y = line() - list.getBoundingClientRect().top;
    if (y <= pts[0][1]) return 0;
    for (let i = 0; i < pts.length - 1; i++) {
      if (y <= pts[i + 1][1]) {
        const t = (y - pts[i][1]) / (pts[i + 1][1] - pts[i][1]);
        return fracs[i] + (fracs[i + 1] - fracs[i]) * t;
      }
    }
    return 1;
  }, []);

  const place = useCallback((f: number) => {
    const path = pathRef.current;
    if (!path || !geo.current.pts.length) return;
    const L = geo.current.len;
    const pt = path.getPointAtLength(clamp(f, 0, 1) * L);
    const p0 = path.getPointAtLength(clamp(f * L - 0.5, 0, L));
    const p1 = path.getPointAtLength(clamp(f * L + 0.5, 0, L));
    const a = (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI + 90;
    planeRef.current?.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${a.toFixed(1)}) translate(-12 -12)`);
    flownRef.current?.setAttribute("stroke-dashoffset", String(1 - f));
    let st = 0;
    for (let i = 0; i < N; i++) if (geo.current.fracs[i] <= f + 0.002) st = i;
    if (st !== stepRef.current) {
      stepRef.current = st;
      setStep(st);
    }
  }, []);

  useMotionValueEvent(scrollY, "change", () => target.set(fracFromScroll()));
  useMotionValueEvent(flown, "change", place);

  // Build the S-curve through the disc centres; rebuild when rows change height.
  useIso(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const lr = list.getBoundingClientRect();
      const pts = discRefs.current.map((el) => {
        const r = el!.getBoundingClientRect();
        return [r.left - lr.left + r.width / 2, r.top - lr.top + r.height / 2] as [number, number];
      });
      geo.current.pts = pts;
      geo.current.fracs = measureFracs(pts);
      setSize({ w: lr.width, h: lr.height });
      setD(seg(pts));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!pathRef.current || !d) return;
    geo.current.len = pathRef.current.getTotalLength() || 1;
    const t = fracFromScroll();
    target.set(t);
    flown.jump(t);
    place(t);
  }, [d, flown, fracFromScroll, place, target]);

  const goTo = (i: number) => {
    const list = listRef.current;
    const pt = geo.current.pts[i];
    if (!list || !pt) return;
    const y = list.getBoundingClientRect().top + window.scrollY + pt[1] - line() + 1;
    scrollCtl.current?.stop();
    scrollCtl.current = scrollWindowTo(y, 0.7);
  };

  const onKey = (e: React.KeyboardEvent) => {
    let i = -1;
    const cur = stepRef.current;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") i = Math.min(N - 1, cur + 1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") i = Math.max(0, cur - 1);
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = N - 1;
    if (i < 0) return;
    e.preventDefault();
    btnRefs.current[i]?.focus({ preventScroll: true });
    goTo(i);
  };

  return (
    <div className="relative overflow-hidden rounded-card border border-[#e1e4e6] bg-[#eff1f2] px-4 py-2">
      <div className="absolute inset-x-0 top-0 h-full opacity-60" aria-hidden="true" style={{ backgroundImage: "radial-gradient(rgba(20,20,20,.06) 1px, transparent 1px)", backgroundSize: "14px 14px" }} />
      <div className="relative">
        <svg className="pointer-events-none absolute left-0 top-0" width={size.w} height={size.h} aria-hidden="true">
          {d && (
            <>
              <path ref={pathRef} d={d} fill="none" stroke="#141414" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
              <path ref={flownRef} d={d} fill="none" stroke="#F4511E" strokeWidth="3" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} />
              <g ref={planeRef} transform="translate(-100 -100)">
                <circle cx="12" cy="12" r="16" fill="#f7f8f8" stroke="#141414" strokeOpacity="0.12" />
                <path d={PLANE_D} fill="#141414" />
              </g>
            </>
          )}
        </svg>
        <ol ref={listRef} className={s.pList} aria-label="How a project flies" data-own-arrows onKeyDown={onKey}>
          {routeSteps.map((w, i) => {
            const state = i < step ? s.done : i === step ? s.cur : "";
            const open = i === step;
            return (
              <li key={w.code} className={s.pRow}>
                <div className={s.pBody}>
                  <button
                    ref={(el) => {
                      btnRefs.current[i] = el;
                    }}
                    type="button"
                    className={`${s.pHead} ${state} cursor-target`}
                    tabIndex={i === step ? 0 : -1}
                    aria-current={open ? "step" : undefined}
                    aria-expanded={open}
                    onClick={() => goTo(i)}
                  >
                    <span className="sr-only">Waypoint </span>
                    <span
                      ref={(el) => {
                        discRefs.current[i] = el;
                      }}
                      className={`${s.disc} shrink-0`}
                    >
                      {pad(i + 1)}
                    </span>
                    <span>
                      <small className={`${s.small} block`}>{w.code}</small>
                      <span className="block text-[17px] font-medium leading-tight text-ink">{w.name}</span>
                    </span>
                  </button>
                  <div className="rounded-xl bg-[#eff1f2]/90 px-1">
                    <p className={`${s.pText} ${open ? "" : s.pClamp}`}>{w.text}</p>
                    {open && <Extra step={w} />}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

/* ---------- static version: no JS, or reduced motion ---------- */

function StaticRoute() {
  return (
    <div>
      <div className={`${s.desk} overflow-hidden rounded-card border border-[#e1e4e6] bg-[#eff1f2]`}>
        <div className={s.bar}>
          <span>Route FD-001 · Idea → Launch</span>
          <span className={s.barMid}>7 waypoints, clear skies</span>
          <b>Waypoint 07 / 07</b>
        </div>
        <div className={s.map}>
          <ChartSvg mode="full" idPrefix="static" />
          {routeSteps.map((w, i) => (
            <div key={w.code} className={`${s.wp} ${i < N - 1 ? s.done : s.cur}`} style={{ left: `${(P[i][0] / VB_W) * 100}%`, top: `${(P[i][1] / VB_H) * 100}%`, cursor: "default" }} aria-hidden="true">
              <span className={s.disc}>{pad(i + 1)}</span>
              <span className={s.chip}>
                <small>{w.code}</small>
                <span>{w.name}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <ol className={`${s.sList} mt-8`} aria-label="How a project flies">
        {routeSteps.map((w, i) => (
          <li key={w.code}>
            <span className={s.sNum} aria-hidden="true">
              {pad(i + 1)}
            </span>
            <div>
              <span className={s.small}>
                Waypoint {pad(i + 1)}, {w.code}
              </span>
              <h3 className="mt-1 text-[22px] font-medium tracking-[-0.02em]">{w.name}</h3>
              <p className={`${s.desc} mt-2`}>{w.text}</p>
              <Extra step={w} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- section ---------- */

export default function RouteMap() {
  const head = useReveal<HTMLDivElement>();
  // Mount only the interactive layout that matches the screen (both are hidden by CSS until then).
  const [mq, setMq] = useState<"desk" | "phone" | null>(null);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 700px)");
    const on = () => setMq(m.matches ? "phone" : "desk");
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  return (
    <section id="route" className={`${s.root} pt-20 md:pt-24 lg:pt-[var(--nav-clear)]`}>
      <div className="wrap">
        <div ref={head} className="rv pb-10 lg:pb-0 xl:[&_h2]:text-[clamp(46px,3.8vw,56px)]">
          <SectionHead
            index="03"
            label="Process"
            meta="The flight plan"
            title={
              <>
                How your project takes <span className="accent">flight.</span>
              </>
            }
          >
            Seven waypoints from the first call to launch day, flown in the open. At every stop you know what we&apos;re
            doing, what you get and where to see it in Hangar.
          </SectionHead>
        </div>

        <div className={s.interactive}>
          <div className={s.desk}>{mq === "desk" ? <DeskRoute /> : <div style={{ height: "calc(7 * 70vh)" }} />}</div>
          <div className={`${s.phone} pb-20`}>{mq === "phone" && <PhoneRoute />}</div>
        </div>
        <div className={`${s.static} pb-20 sm:pb-28`}>
          <StaticRoute />
        </div>
      </div>
    </section>
  );
}

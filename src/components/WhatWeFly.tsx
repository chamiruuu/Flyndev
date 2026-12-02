"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { services, type Service } from "@/data/services";
import { Arrow, Eyebrow, Heading } from "./ui";

/* Radar geometry, as fractions of the scope radius (rings match the Figma: 128/198/263 of 304). */
const RINGS = [0.42, 0.65, 0.87];
/* degrees per second for each ring; inner flies faster, rings alternate direction */
const SPEED = [9, -6, 4];
const SWEEP_SECONDS = 6;
const TRAIL_DEG = 26;

function polar(r: number, deg: number) {
  const a = ((deg - 90) * Math.PI) / 180;
  // rounded so server and client render identical attribute strings
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return { x: round(50 + r * 50 * Math.cos(a)), y: round(50 + r * 50 * Math.sin(a)) };
}

function arcPath(r: number, from: number, to: number) {
  const a = polar(r, from);
  const b = polar(r, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  const sweep = to > from ? 1 : 0;
  return `M${a.x} ${a.y} A${r * 50} ${r * 50} 0 ${large} ${sweep} ${b.x} ${b.y}`;
}

export default function WhatWeFly() {
  const [active, setActive] = useState<number | null>(null); // locked by user
  const [auto, setAuto] = useState(0); // auto-pilot cycle when idle
  const [touched, setTouched] = useState(false);
  const shown = active ?? (touched ? null : auto);

  const planeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const trailRefs = useRef<(SVGPathElement | null)[]>([]);
  const lockRef = useRef<SVGLineElement | null>(null);
  const bearings = useRef(services.map((s) => s.bearing));
  const activeRef = useRef<number | null>(null);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  /* Animation loop: move contacts, light them when the sweep passes, draw trails + lock line. */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const sweepDeg = ((now / 1000) % SWEEP_SECONDS) * (360 / SWEEP_SECONDS);
      services.forEach((s, i) => {
        const locked = activeRef.current === i;
        if (!reduce && !locked) bearings.current[i] = (bearings.current[i] + SPEED[s.ring] * dt + 360) % 360;
        const b = bearings.current[i];
        const p = polar(RINGS[s.ring], b);
        const dir = SPEED[s.ring] > 0 ? 90 : -90;
        const el = planeRefs.current[i];
        if (el) {
          el.style.left = `${p.x}%`;
          el.style.top = `${p.y}%`;
          // how recently the sweep crossed this contact (0..1)
          const since = (sweepDeg - b + 360) % 360;
          const glow = Math.max(0, 1 - since / 140);
          el.style.setProperty("--glow", glow.toFixed(3));
          el.style.setProperty("--heading", `${b + dir}deg`);
        }
        const tr = trailRefs.current[i];
        if (tr) {
          const back = SPEED[s.ring] > 0 ? b - TRAIL_DEG : b + TRAIL_DEG;
          tr.setAttribute("d", arcPath(RINGS[s.ring], Math.min(back, b), Math.max(back, b)));
        }
        if (locked && lockRef.current) {
          lockRef.current.setAttribute("x2", String(p.x));
          lockRef.current.setAttribute("y2", String(p.y));
        }
      });
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  /* Auto-pilot: until the visitor interacts, the tower walks through each contact. */
  useEffect(() => {
    if (touched) return;
    const id = setInterval(() => setAuto((a) => (a + 1) % services.length), 4200);
    return () => clearInterval(id);
  }, [touched]);

  const lock = useCallback((i: number | null) => {
    setTouched(true);
    setActive(i);
  }, []);

  const current = shown === null ? null : services[shown];

  return (
    <section id="services" className="relative overflow-hidden py-20 sm:py-28 lg:py-[120px]">
      {/* Mobile order: heading → radar → readout. Desktop: copy left, radar right spanning both rows. */}
      <div className="wrap grid gap-x-16 gap-y-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,608px)] xl:grid-rows-[auto_1fr] 2xl:gap-x-24">
        <div className="xl:col-start-1 xl:self-end">
          <Eyebrow label="Services" />
          <Heading pre="What we " accent="fly." className="mt-4 text-[clamp(48px,6vw,72px)]" />
          <p className="lede mt-5 max-w-[451px]">
            A comprehensive range of digital capabilities, brought together to meet the demands of modern businesses.
            Explore what we do, discover what&apos;s possible and find the right solutions to take your business further.
          </p>
        </div>

        {/* Tower readout + flight strips */}
        <div className="xl:col-start-1 xl:row-start-2">
          <Readout service={current} locked={active !== null} />

          {/* Flight strips: the accessible, tappable list of every service */}
          <ul className="mt-6 grid gap-2 sm:grid-cols-2" onMouseLeave={() => setActive(null)}>
            {services.map((s, i) => {
              const on = shown === i;
              return (
                <li key={s.no}>
                  <button
                    type="button"
                    onMouseEnter={() => lock(i)}
                    onFocus={() => lock(i)}
                    onClick={() => lock(active === i ? null : i)}
                    aria-pressed={active === i}
                    className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition ${
                      on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink hover:border-ink"
                    }`}
                  >
                    <span className={`font-mono text-[11px] tracking-[0.1em] ${on ? "text-orange" : "text-muted"}`}>
                      {s.no}
                    </span>
                    <span className="flex-1 text-[14.5px] leading-tight">{s.title}</span>
                    <span className={`font-mono text-[10px] tracking-[0.1em] ${on ? "text-paper/60" : "text-muted/70"}`}>
                      {s.altitude}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Radar scope */}
        <div className="row-start-2 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:self-center">
          <div
            className="relative mx-auto aspect-square w-full max-w-[608px] select-none overflow-hidden rounded-[28px] border border-line bg-cream"
            onMouseLeave={() => setActive(null)}
          >
            <ScopeChrome />

            <div className="absolute inset-[5%]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden>
                {/* range rings */}
                {RINGS.map((r, i) => (
                  <circle key={r} cx="50" cy="50" r={r * 50} fill="none" stroke="#141414" strokeOpacity={i === 2 ? 0.9 : 0.75} strokeWidth="0.22" />
                ))}
                <circle cx="50" cy="50" r="50" fill="none" stroke="#141414" strokeOpacity="0.12" strokeWidth="0.2" strokeDasharray="0.6 1.2" />
                {/* crosshair + bearings */}
                <path d="M50 0V100M0 50H100" stroke="#141414" strokeOpacity="0.08" strokeWidth="0.2" />
                {Array.from({ length: 72 }).map((_, i) => {
                  const a = polar(1, i * 5);
                  const b = polar(i % 6 === 0 ? 0.955 : 0.975, i * 5);
                  return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#141414" strokeOpacity="0.25" strokeWidth="0.2" />;
                })}
                {[0, 90, 180, 270].map((d) => {
                  const p = polar(0.9, d + 6);
                  return (
                    <text key={d} x={p.x} y={p.y} fontSize="2.1" fill="#5f5853" fontFamily="var(--font-geist-mono)" textAnchor="middle" dominantBaseline="middle">
                      {String(d).padStart(3, "0")}
                    </text>
                  );
                })}
                {/* altitude labels on the rings */}
                {["LOW", "MID", "HIGH"].map((t, i) => {
                  const p = polar(RINGS[i], 180);
                  return (
                    <text key={t} x={p.x + 1.2} y={p.y - 1.2} fontSize="1.8" fill="#5f5853" fontFamily="var(--font-geist-mono)" letterSpacing="0.2">
                      {t}
                    </text>
                  );
                })}
                {/* trails */}
                {services.map((s, i) => (
                  <path
                    key={s.no}
                    ref={(el) => {
                      trailRefs.current[i] = el;
                    }}
                    fill="none"
                    stroke={shown === i ? "#f4511e" : "#141414"}
                    strokeOpacity={shown === null || shown === i ? 0.45 : 0.12}
                    strokeWidth="0.5"
                    strokeDasharray="0.4 1"
                    strokeLinecap="round"
                  />
                ))}
                {/* lock-on line from the tower */}
                {active !== null && (
                  <line ref={lockRef} x1="50" y1="50" x2="50" y2="50" stroke="#f4511e" strokeWidth="0.35" strokeDasharray="1 0.8" />
                )}
              </svg>

              {/* sweep */}
              <div
                className="pointer-events-none absolute inset-0 rounded-full motion-safe:animate-sweep"
                style={{
                  animationDuration: `${SWEEP_SECONDS}s`,
                  background:
                    "conic-gradient(from 0deg, rgba(244,81,30,0) 0deg, rgba(244,81,30,0) 300deg, rgba(244,81,30,0.06) 330deg, rgba(244,81,30,0.22) 359deg, rgba(244,81,30,0.6) 360deg)",
                }}
                aria-hidden
              />

              <Tower />

              {/* contacts */}
              {services.map((s, i) => {
                const on = shown === i;
                const dim = shown !== null && !on;
                return (
                  <button
                    key={s.no}
                    type="button"
                    ref={(el) => {
                      planeRefs.current[i] = el;
                    }}
                    onMouseEnter={() => lock(i)}
                    onFocus={() => lock(i)}
                    onClick={() => lock(active === i ? null : i)}
                    aria-label={`${s.no} ${s.title}`}
                    aria-pressed={active === i}
                    className="absolute z-10 -translate-x-1/2 -translate-y-1/2 p-3 outline-none transition-opacity duration-300 focus-visible:ring-2 focus-visible:ring-orange"
                    style={{ opacity: dim ? 0.35 : 1, left: "50%", top: "50%" }}
                  >
                    <span className="relative block size-[22px] sm:size-[26px]">
                      {/* sweep glow */}
                      <span
                        className="absolute inset-[-10px] rounded-full bg-orange"
                        style={{ opacity: "calc(var(--glow, 0) * 0.28)", transform: "scale(calc(0.6 + var(--glow, 0) * 0.6))" }}
                      />
                      {/* lock brackets */}
                      <span
                        className={`absolute inset-[-9px] transition-all duration-300 ${on ? "scale-100 opacity-100" : "scale-150 opacity-0"}`}
                        aria-hidden
                      >
                        {["left-0 top-0 border-l border-t", "right-0 top-0 border-r border-t", "left-0 bottom-0 border-l border-b", "right-0 bottom-0 border-r border-b"].map((c) => (
                          <span key={c} className={`absolute size-[8px] border-orange ${c}`} style={{ borderWidth: undefined }} />
                        ))}
                      </span>
                      <svg
                        viewBox="0 0 24 24"
                        className={`relative size-full transition-colors ${on ? "text-orange" : "text-ink"}`}
                        style={{ transform: "rotate(var(--heading, 0deg))" }}
                        fill="currentColor"
                        aria-hidden
                      >
                        <path d="M12 1.5c.9 0 1.5 1 1.5 2.2V9l8 4.6v2.1l-8-2.3v5.2l2.3 1.7V22L12 21l-3.8 1v-1.7l2.3-1.7v-5.2l-8 2.3v-2.1l8-4.6V3.7c0-1.2.6-2.2 1.5-2.2Z" />
                      </svg>
                    </span>
                    {/* data tag */}
                    <span
                      className={`pointer-events-none absolute left-[calc(100%-4px)] top-[2px] whitespace-nowrap rounded-[4px] px-[6px] py-[3px] text-left font-mono text-[9.5px] leading-[1.25] tracking-[0.08em] transition-colors sm:text-[10px] ${
                        on ? "bg-ink text-paper" : "bg-paper/80 text-ink"
                      }`}
                    >
                      {s.callsign}
                      <span className={`block ${on ? "text-orange" : "text-muted"}`}>{s.altitude}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="label mt-4 text-center xl:hidden">Tap a flight to see what it carries</p>
        </div>
      </div>
    </section>
  );
}

/** Corner HUD text on the scope. */
function ScopeChrome() {
  return (
    <>
      <div className="dotted-grid absolute inset-0 opacity-60" aria-hidden />
      <div className="absolute left-4 top-4 font-mono text-[9.5px] leading-[1.5] tracking-[0.12em] text-muted sm:left-5 sm:top-5 sm:text-[10.5px]" aria-hidden>
        FLYNDEV TOWER · CMB
        <br />
        <span className="text-ink">APP 118.70</span>
      </div>
      <div className="absolute right-4 top-4 flex items-center gap-2 font-mono text-[9.5px] tracking-[0.12em] text-muted sm:right-5 sm:top-5 sm:text-[10.5px]" aria-hidden>
        <span className="relative size-[6px] rounded-full bg-orange">
          <span className="absolute inset-0 rounded-full bg-orange motion-safe:animate-ping2" />
        </span>
        LIVE · 06 CONTACTS
      </div>
      <div className="absolute bottom-4 left-4 font-mono text-[9.5px] tracking-[0.12em] text-muted sm:bottom-5 sm:left-5 sm:text-[10.5px]" aria-hidden>
        RNG 40NM
      </div>
      <div className="absolute bottom-4 right-4 font-mono text-[9.5px] tracking-[0.12em] text-muted sm:bottom-5 sm:right-5 sm:text-[10.5px]" aria-hidden>
        SWEEP {SWEEP_SECONDS}.0s
      </div>
    </>
  );
}

/** The control tower at the centre of the scope. */
function Tower() {
  return (
    <div className="absolute left-1/2 top-1/2 z-[5] -translate-x-1/2 -translate-y-[62%]" aria-hidden>
      <svg viewBox="0 0 60 84" className="h-[64px] w-auto sm:h-[84px]">
        {/* beacon */}
        <line x1="30" y1="2" x2="30" y2="10" stroke="#141414" strokeWidth="1.4" />
        <circle cx="30" cy="3" r="2.4" fill="#f4511e">
          <animate attributeName="opacity" values="1;0.2;1" dur="1.4s" repeatCount="indefinite" />
        </circle>
        {/* roof */}
        <path d="M14 14h32l-3-4H17Z" fill="#141414" />
        {/* cab with slanted windows */}
        <path d="M10 14h40l-5 14H15Z" fill="#141414" />
        <path d="M14.5 17h31l-3.4 8.5h-24.2Z" fill="#f7f5f1" opacity="0.92" />
        {[20, 26, 32, 38].map((x) => (
          <line key={x} x1={x} y1="17" x2={x + 0.6} y2="25.5" stroke="#141414" strokeWidth="1.2" />
        ))}
        <rect x="15" y="28" width="30" height="3" fill="#141414" />
        {/* shaft */}
        <path d="M22 31h16l2 44H20Z" fill="#141414" />
        <rect x="27" y="38" width="6" height="2" fill="#f4511e" />
        <rect x="27" y="48" width="6" height="2" fill="#f7f5f1" opacity="0.5" />
        <rect x="27" y="58" width="6" height="2" fill="#f7f5f1" opacity="0.5" />
        {/* base */}
        <path d="M12 75h36v5H12Z" fill="#141414" />
        <path d="M4 80h52v4H4Z" fill="#141414" opacity="0.18" />
      </svg>
    </div>
  );
}

/** The ATC readout: what the tower says about the contact it has locked. */
function Readout({ service, locked }: { service: Service | null; locked: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-paper" aria-live="polite">
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <span className="label">{locked ? "Contact locked" : service ? "Auto-tracking" : "Scanning airspace"}</span>
        <span className="font-mono text-[11px] tracking-[0.1em] text-muted">
          {service ? `SQK ${service.squawk}` : "—"}
        </span>
      </div>
      {/* Every readout sits in the same grid cell, so the box is always as tall as the longest one
          and never resizes when a different service is locked. Only the shown one is visible. */}
      <div className="grid px-5 py-5">
        {services.map((s) => {
          const on = service?.no === s.no;
          return (
            <div
              key={s.no}
              className={`[grid-area:1/1] ${on ? "visible animate-[fadeUp_.45s_cubic-bezier(.2,.7,.2,1)]" : "invisible"}`}
              aria-hidden={!on}
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-serif text-[34px] italic leading-none text-orange">{s.no}</span>
                <h3 className="text-[22px] font-medium leading-tight tracking-[-0.02em] text-ink sm:text-[24px]">{s.title}</h3>
              </div>
              <p className="mt-3 max-w-[520px] text-[15px] leading-[1.5] text-muted">{s.description}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] tracking-[0.1em] text-muted">
                  {s.callsign} · {s.altitude} · CLEARED
                </span>
                <Link
                  href="#contact"
                  tabIndex={on ? undefined : -1}
                  className="group inline-flex items-center gap-2 text-[14px] font-medium text-ink"
                >
                  Request clearance
                  <span className="grid size-[24px] place-items-center rounded-full bg-orange text-paper transition-transform group-hover:translate-x-1">
                    <Arrow className="size-[14px]" />
                  </span>
                </Link>
              </div>
            </div>
          );
        })}
        <p className={`[grid-area:1/1] text-[15px] text-muted ${service ? "invisible" : "visible"}`} aria-hidden={!!service}>
          Hover a flight on the radar to see what it carries.
        </p>
      </div>
    </div>
  );
}

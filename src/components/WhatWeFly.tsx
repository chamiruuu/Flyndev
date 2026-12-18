"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { services, type Service } from "@/data/services";
import { servicePages } from "@/data/servicePages";
import { Arrow, Heading, SectionLabel } from "./ui";
import Tower3D from "./services/Tower3D";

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
  const shown = active ?? auto; // there is always one on screen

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

  /* Auto-pilot: the tower walks through the contacts, holds while the visitor has one, then carries on
     from that one. On touch screens a tapped contact is held for 9 seconds. */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (active !== null) {
      if (window.matchMedia("(hover: hover)").matches) return;
      const t = setTimeout(() => setActive(null), 9000);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setAuto((a) => (a + 1) % services.length), 4200);
    return () => clearTimeout(t);
  }, [active, auto]);

  const lock = useCallback((i: number | null) => {
    if (i !== null) setAuto(i);
    setActive(i);
  }, []);

  const current = services[shown];

  return (
    <section id="services" className="section overflow-hidden">
      {/* Mobile order: heading → radar → readout. Desktop: copy left, radar right spanning both rows. */}
      <div className="wrap grid gap-x-16 gap-y-10 xl:grid-cols-[minmax(0,1fr)_minmax(0,min(600px,calc(100svh-152px),42vw))] xl:grid-rows-[auto_auto] xl:items-start 2xl:gap-x-24">
        <div className="xl:col-start-1">
          <SectionLabel index="01" label="Services" />
          <Heading pre="What we " accent="fly." className="mt-8" />
          <p className="lede mt-6">
            From the site that wins a customer&apos;s trust in seconds to the system that runs your operations, every
            flight is planned, built and supported by the same crew. Nothing gets lost between handoffs, and you always
            know who is flying.
          </p>
        </div>

        {/* Tower readout, with a tab for every service (the accessible list of all six) */}
        <div className="xl:col-start-1 xl:row-start-2">
          <Readout service={current} shown={shown} active={active} locked={active !== null} onLock={lock} />
        </div>

        {/* Radar scope */}
        <div className="row-start-2 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:self-center">
          <div
            data-sig="radar"
            className="relative mx-auto aspect-square w-full max-w-[min(600px,calc(100svh-152px))] xl:max-w-[min(600px,calc(100svh-152px),42vw)] select-none overflow-hidden rounded-card border border-line bg-cream"
            onMouseLeave={() => setActive(null)}
          >
            <ScopeChrome />

            <div className="absolute inset-[5%]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" aria-hidden>
                {/* range rings */}
                {RINGS.map((r, i) => (
                  <circle key={r} data-sig-ring pathLength={1} cx="50" cy="50" r={r * 50} fill="none" stroke="#141414" strokeOpacity={i === 2 ? 0.9 : 0.75} strokeWidth="0.22" />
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
                    <text key={d} x={p.x} y={p.y} fontSize="2.1" fill="#555b60" fontFamily="var(--font-geist-mono)" textAnchor="middle" dominantBaseline="middle">
                      {String(d).padStart(3, "0")}
                    </text>
                  );
                })}
                {/* altitude labels on the rings */}
                {["LOW", "MID", "HIGH"].map((t, i) => {
                  const p = polar(RINGS[i], 180);
                  return (
                    <text key={t} x={p.x + 1.2} y={p.y - 1.2} fontSize="1.8" fill="#555b60" fontFamily="var(--font-geist-mono)" letterSpacing="0.2">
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
                    strokeOpacity={shown === i ? 0.45 : 0.12}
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

              {/* 3D control tower standing on the scope's centre */}
              <Tower3D className="pointer-events-none absolute bottom-[47%] left-1/2 z-[5] aspect-[0.8] w-[30%] -translate-x-1/2" />

              {/* contacts */}
              {services.map((s, i) => {
                const on = shown === i;
                const dim = !on;
                return (
                  <button
                    key={s.no}
                    type="button"
                    ref={(el) => {
                      planeRefs.current[i] = el;
                    }}
                    data-sig-blip
                    onMouseEnter={() => lock(i)}
                    onFocus={() => lock(i)}
                    onBlur={() => lock(null)}
                    onClick={() => lock(i)}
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
                        className={`absolute inset-[-9px] transition-[transform,opacity] duration-300 ${on ? "scale-100 opacity-100" : "scale-150 opacity-0"}`}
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
                      className={`pointer-events-none absolute left-[calc(100%-4px)] top-[2px] whitespace-nowrap rounded-[4px] px-[6px] py-1 text-left font-mono text-[10.5px] leading-[1.25] tracking-[0.08em] transition-colors ${
                        on ? "bg-ink text-paper" : "hidden bg-paper/80 text-ink sm:block"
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
      <div className="absolute left-4 top-4 font-mono text-micro text-muted sm:left-5 sm:top-5" aria-hidden>
        FLYNDEV TOWER · CMB
        <br />
        <span className="text-ink">APP 118.70</span>
      </div>
      <div className="absolute right-4 top-4 flex items-center gap-2 font-mono text-micro text-muted sm:right-5 sm:top-5" aria-hidden>
        <span className="size-[6px] rounded-full bg-orange" />
        LIVE · 06 CONTACTS
      </div>
      <div className="absolute bottom-4 left-4 font-mono text-micro text-muted sm:bottom-5 sm:left-5" aria-hidden>
        RNG 40NM
      </div>
      <div className="absolute bottom-4 right-4 font-mono text-micro text-muted sm:bottom-5 sm:right-5" aria-hidden>
        SWEEP {SWEEP_SECONDS}.0s
      </div>
    </>
  );
}

/** The ATC readout: what the tower says about the contact it has locked. */
function Readout({
  service,
  shown,
  active,
  locked,
  onLock,
}: {
  service: Service;
  shown: number;
  active: number | null;
  locked: boolean;
  onLock: (i: number | null) => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-line bg-paper shadow-float">
      <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-3">
        <span className="label">{locked ? "Contact locked" : "Auto-tracking"}</span>
        <span className="font-mono text-label text-faint">{`SQK ${service.squawk}`}</span>
      </div>

      {/* Service tabs: one per contact on the radar. Hover or focus to track, click to lock. */}
      <ul className="grid grid-cols-3 gap-1.5 border-b border-line bg-canvas p-2 sm:grid-cols-6" onMouseLeave={() => onLock(null)} aria-label="Services">
        {services.map((s, i) => {
          const on = shown === i;
          return (
            <li key={s.no}>
              <button
                type="button"
                onMouseEnter={() => onLock(i)}
                onFocus={() => onLock(i)}
                onBlur={() => onLock(null)}
                onClick={() => onLock(i)}
                aria-pressed={active === i}
                aria-label={`${s.no} ${s.title}`}
                className={`flex w-full flex-col items-start rounded-[10px] px-2.5 py-2 text-left font-mono transition-colors duration-200 ${
                  on ? "bg-ink text-paper" : "text-ink hover:bg-cream"
                }`}
              >
                <span className={`text-micro ${on ? "text-orange" : "text-faint"}`}>{s.no}</span>
                <span className="text-label">{s.short}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* Every readout sits in the same grid cell, so the box is always as tall as the longest one
          and never resizes when a different service is locked. Only the shown one is visible. */}
      <div className="grid p-6" aria-live={locked ? "polite" : "off"}>
        {services.map((s) => {
          const on = service.no === s.no;
          return (
            <div
              key={s.no}
              className={`[grid-area:1/1] ${on ? "visible animate-[fadeUp_.45s_cubic-bezier(.2,.7,.2,1)]" : "invisible"}`}
              aria-hidden={!on}
            >
              <div className="flex items-baseline gap-3">
                <span className="wide text-[24px] leading-none text-orange">{s.no}</span>
                <h3 className="text-[23px] font-semibold leading-tight tracking-[-0.015em] text-ink">{s.title}</h3>
              </div>
              <p className="mt-3 max-w-prose text-[16px] leading-[1.6] text-muted">{s.description}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Usually on board">
                {s.includes.map((x) => (
                  <li key={x} className="rounded-md border border-line bg-canvas px-3 py-1 text-[14px] text-ink-2">
                    {x}
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                <span className="font-mono text-label text-faint">
                  {s.callsign} · {s.altitude} · CLEARED
                </span>
                <span className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  {/* the service's own page (2026-12-07): a quiet text link, the button stays the main action */}
                  <Link
                    href={`/services/${servicePages.find((p) => p.no === s.no)?.slug}`}
                    tabIndex={on ? undefined : -1}
                    className="text-[15px] font-medium text-muted underline decoration-line-strong decoration-1 underline-offset-4 transition-colors hover:text-ink hover:decoration-orange"
                  >
                    Read more<span className="sr-only"> about {s.title}</span>
                  </Link>
                  <Link
                    href="/contact"
                    tabIndex={on ? undefined : -1}
                    className="group inline-flex items-center gap-2 rounded-full text-[15px] font-medium text-ink"
                  >
                    Request clearance
                    <span className="grid size-[26px] place-items-center rounded-full bg-orange text-paper transition-transform duration-300 group-hover:translate-x-0.5">
                      <Arrow className="size-[15px]" />
                    </span>
                  </Link>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The flight log's chapter rail (wide screens). It follows the reader: the chapter in view lights up, an orange
 * line fills the rail down to it, and the altitude climbs and descends with the story (on the stand, climbing,
 * cruising, a dip for turbulence, on approach, at the gate). Without JavaScript it is a plain list of links.
 */
const ALT: Record<string, number> = { preflight: 0, takeoff: 12000, cruise: 32000, turbulence: 27000, landing: 2500, debrief: 0 };
const fmt = (n: number) => Math.round(n / 100) * 100;

export default function AltitudeRail({ chapters }: { chapters: readonly (readonly [string, string, string])[] }) {
  const [active, setActive] = useState(0);
  const [alt, setAlt] = useState(() => ALT[chapters[0][2]] ?? 0);
  const shown = useRef(ALT[chapters[0][2]] ?? 0);

  // the chapter whose top has most recently passed the upper third of the screen
  useEffect(() => {
    const els = chapters.map(([, , id]) => document.getElementById(id));
    const pick = () => {
      const line = window.innerHeight * 0.35;
      let i = 0;
      els.forEach((el, k) => {
        if (el && el.getBoundingClientRect().top < line) i = k;
      });
      setActive(i);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    return () => {
      window.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
    };
  }, [chapters]);

  // the altitude counts toward the chapter's value (instant with reduced motion)
  useEffect(() => {
    const target = ALT[chapters[active][2]] ?? 32000;
    const dur = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    let raf = 0;
    const from = shown.current;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      const e = 1 - Math.pow(1 - k, 3);
      shown.current = from + (target - from) * e;
      setAlt(shown.current);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [active, chapters]);

  const ground = fmt(alt) === 0;
  const fill = chapters.length > 1 ? (active / (chapters.length - 1)) * 100 : 0;

  return (
    <aside aria-label="Flight log chapters" className="sticky top-28 hidden w-[150px] shrink-0 pt-24 xl:block">
      <p className="font-mono text-micro text-faint">ALTITUDE</p>
      <p className="mt-1 font-mono text-[18px] font-medium tabular-nums">
        {ground ? (active === 0 ? "ON STAND" : "AT GATE") : `${fmt(alt).toLocaleString("en-US")} FT`}
      </p>
      <ol className="relative mt-6 border-l border-dashed border-line-strong pl-5">
        {/* the part of the route already flown */}
        <span
          aria-hidden
          className="absolute -left-px top-[19px] w-px origin-top bg-orange transition-[height] duration-700 [transition-timing-function:var(--ease)]"
          style={{ height: `calc((100% - 38px) * ${fill / 100})` }}
        />
        {chapters.map(([n, t, id], i) => {
          const on = i === active;
          const past = i < active;
          return (
            <li key={id} className="relative py-2.5">
              <i
                className={`absolute -left-[25px] top-[15px] size-[9px] rounded-full border transition-[background-color,border-color,transform] duration-500 ${
                  on ? "scale-125 border-orange bg-orange" : past ? "border-orange bg-paper" : "border-line-strong bg-paper"
                }`}
              />
              <a
                href={`#${id}`}
                aria-current={on ? "true" : undefined}
                className={`text-[13px] font-medium transition-colors duration-300 hover:text-ink ${on ? "text-ink" : "text-faint"}`}
              >
                {n} {t}
              </a>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}

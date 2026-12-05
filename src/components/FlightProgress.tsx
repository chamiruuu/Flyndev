"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Owner's pick (2026-12-05): the home page as one flight. A thin dashed route on the right edge with one
 * waypoint per section; a small plane rides it with the scroll and sits exactly on a waypoint when that
 * section reaches the top. Decorative only (owner, 2026-12-05): the dots are not links, and the plane shows
 * only while the page is scrolling.
 * Desktop only (lg+); phones keep the page clean. Scroll-tied, so it moves only when the visitor moves.
 */
const STOPS = [
  { id: "top", code: "CMB", name: "Takeoff" },
  { id: "services", code: "SVC", name: "Services" },
  { id: "flights", code: "FLT", name: "Flights" },
  { id: "route", code: "RTE", name: "Process" },
  { id: "hangar", code: "HGR", name: "Hangar" },
  { id: "about", code: "WHY", name: "Why Flyndev" },
  { id: "stories", code: "ARR", name: "Stories" },
  { id: "contact", code: "LND", name: "Landing" },
];

export default function FlightProgress() {
  const planeRef = useRef<HTMLSpanElement>(null);
  const trailRef = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      // each stop's scroll position: when its section top meets the top of the screen (the last one at the very end)
      const tops = STOPS.map((st, i) => {
        const el = document.getElementById(st.id);
        if (!el) return i === 0 ? 0 : max;
        return Math.min(max, Math.max(0, el.getBoundingClientRect().top + y - 1));
      });
      tops[0] = 0;
      tops[tops.length - 1] = max;
      let seg = 0;
      while (seg < tops.length - 2 && y >= tops[seg + 1]) seg++;
      const span = Math.max(1, tops[seg + 1] - tops[seg]);
      const local = Math.min(1, Math.max(0, (y - tops[seg]) / span));
      const p = (seg + local) / (STOPS.length - 1);
      if (planeRef.current) planeRef.current.style.transform = `translate(-50%, -50%) translateY(calc(${p} * var(--fp-h)))`;
      if (trailRef.current) trailRef.current.style.transform = `scaleY(${p})`;
      setAt(local > 0.98 ? seg + 1 : seg);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // the plane only shows while the page is moving, then fades out
    let hide = 0;
    const onScroll = () => {
      kick();
      planeRef.current?.style.setProperty("opacity", "1");
      window.clearTimeout(hide);
      hide = window.setTimeout(() => planeRef.current?.style.setProperty("opacity", "0"), 900);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", kick);
    const ro = new ResizeObserver(kick);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hide);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", kick);
      ro.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 lg:block xl:right-7"
      style={{ "--fp-h": "min(46vh, 420px)" } as React.CSSProperties}
    >
      <div className="relative w-4" style={{ height: "var(--fp-h)" }}>
        <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l border-dashed border-line-strong" aria-hidden />
        <span
          ref={trailRef}
          className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 origin-top bg-ink/60"
          style={{ transform: "scaleY(0)" }}
          aria-hidden
        />
        {STOPS.map((st, i) => (
          <span
            key={st.id}
            className={`absolute left-1/2 block size-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300 ${
              i <= at ? "border-ink bg-ink" : "border-line-strong bg-paper"
            }`}
            style={{ top: `${(i / (STOPS.length - 1)) * 100}%` }}
          />
        ))}
        <span ref={planeRef} className="absolute left-1/2 top-0 transition-opacity duration-300" style={{ transform: "translate(-50%, -50%)", opacity: 0 }}>
          <svg viewBox="0 0 24 24" className="block size-[14px] rotate-180 text-orange" fill="currentColor">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
          </svg>
        </span>
      </div>
    </div>
  );
}

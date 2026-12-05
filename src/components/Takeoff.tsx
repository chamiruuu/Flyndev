"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

/**
 * Owner's pick (2026-12-05): any link to /contact ("Start your flight", "Radio us", footer links) takes off.
 * A small plane leaves from the button that was clicked and climbs out of the top-right corner, drawing a
 * contrail, while the page fades to paper; then the contact page opens and the paper fades away.
 * Mounted once in the root layout, so it survives the client-side navigation. Skipped with reduced motion,
 * modifier clicks and new tabs (the link then behaves normally).
 */
const DUR = 950;
const PLANE = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";

type Flight = { x0: number; y0: number; w: number; h: number };

export default function Takeoff() {
  const router = useRouter();
  const pathname = usePathname();
  const [flight, setFlight] = useState<Flight | null>(null);
  const [landing, setLanding] = useState(false);
  const busy = useRef(false);
  const pathRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const fromPath = useRef(pathname);

  // catch clicks on links to /contact before Next's Link handles them
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (busy.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname !== "/contact" || location.pathname === "/contact") return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      e.preventDefault();
      busy.current = true;
      const b = a.getBoundingClientRect();
      fromPath.current = location.pathname;
      setFlight({ x0: b.left + b.width / 2, y0: b.top + b.height / 2, w: window.innerWidth, h: window.innerHeight });
      router.prefetch(url.pathname);
      window.setTimeout(() => router.push(url.pathname + url.search + url.hash), DUR - 80);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // fly: the plane follows a climbing curve from the button to beyond the top-right corner
  useEffect(() => {
    if (!flight) return undefined;
    const { x0, y0, w, h } = flight;
    const x3 = w + 60;
    const y3 = -60;
    const c1 = { x: x0 + w * 0.08, y: y0 + Math.min(80, h * 0.08) };
    const c2 = { x: x0 + (x3 - x0) * 0.55, y: y0 - h * 0.05 };
    const d = `M${x0},${y0} C${c1.x},${c1.y} ${c2.x},${c2.y} ${x3},${y3}`;
    const path = pathRef.current;
    if (path) path.setAttribute("d", d);
    const len = path?.getTotalLength() ?? 1;
    const t0 = performance.now();
    let raf = 0;
    const ease = (t: number) => t * t * (3 - 2 * t) * 0.35 + t * t * 0.65; // slow roll, then climb
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / DUR);
      const k = ease(t);
      if (path && planeRef.current) {
        const p = path.getPointAtLength(len * k);
        const q = path.getPointAtLength(Math.min(len, len * k + 1));
        const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90;
        planeRef.current.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${ang}) scale(${1 + k * 0.6}) translate(-12 -12)`);
        path.style.strokeDashoffset = String(len * (1 - k));
      }
      if (veilRef.current) veilRef.current.style.opacity = String(Math.max(0, Math.min(1, (t - 0.35) / 0.55)));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    if (path) {
      path.style.strokeDasharray = `${len}`;
      path.style.strokeDashoffset = `${len}`;
    }
    raf = requestAnimationFrame(step);
    // never leave the veil up if navigation fails
    const bail = window.setTimeout(() => {
      busy.current = false;
      setFlight(null);
    }, 6000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(bail);
    };
  }, [flight]);

  // landed: the contact page is in, lift the paper
  useEffect(() => {
    if (!flight || pathname === fromPath.current) return undefined;
    window.scrollTo(0, 0);
    setLanding(true);
    const t = window.setTimeout(() => {
      setFlight(null);
      setLanding(false);
      busy.current = false;
    }, 520);
    return () => window.clearTimeout(t);
  }, [pathname, flight]);

  if (!flight) return null;
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[90] transition-opacity duration-500"
      style={{ opacity: landing ? 0 : 1 }}
      aria-hidden
    >
      <div ref={veilRef} className="absolute inset-0 bg-paper" style={{ opacity: 0 }} />
      <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${flight.w} ${flight.h}`}>
        <path ref={pathRef} fill="none" stroke="var(--c-orange)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        <g ref={planeRef}>
          <path d={PLANE} fill="var(--c-ink)" />
        </g>
      </svg>
    </div>
  );
}

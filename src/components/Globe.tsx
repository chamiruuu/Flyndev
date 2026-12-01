"use client";

import { useEffect, useRef } from "react";
import dots from "@/data/globe-dots.json";

/**
 * Dotted globe redrawn from the Figma dot positions (891×891 frame).
 * Routes radiate out of Colombo HQ; one plane flies the routes on a loop.
 */
const HUB = { x: 552, y: 526 };
const ENDPOINTS = [
  { x: 193, y: 150, bend: -60 },
  { x: 371, y: 388, bend: 20 },
  { x: 718, y: 545, bend: -14 },
  { x: 880, y: 230, bend: 40 },
  { x: 735, y: 744, bend: -30 },
  { x: 229, y: 578, bend: 30 },
  { x: 327, y: 165, bend: 40 },
];

function route(e: (typeof ENDPOINTS)[number]) {
  const mx = (HUB.x + e.x) / 2;
  const my = (HUB.y + e.y) / 2;
  const dx = e.x - HUB.x;
  const dy = e.y - HUB.y;
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx + (-dy / len) * e.bend;
  const cy = my + (dx / len) * e.bend;
  return `M${HUB.x} ${HUB.y} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${e.x} ${e.y}`;
}

// Hide source dots that sit on route endpoints or the hub; we draw those as orange markers.
const landDots = (dots as number[][]).filter(
  ([x, y]) => ![HUB, ...ENDPOINTS].some((p) => Math.hypot(p.x - x, p.y - y) < 12),
);

export default function Globe({ className = "" }: { className?: string }) {
  const ref = useRef<SVGGElement>(null);

  // Gentle parallax tilt toward the pointer.
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onMove = (ev: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const nx = ev.clientX / window.innerWidth - 0.5;
        const ny = ev.clientY / window.innerHeight - 0.5;
        el.style.transform = `translate(${nx * -14}px, ${ny * -10}px)`;
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg viewBox="0 0 891 891" className={className} role="img" aria-label="Flyndev routes out of Colombo HQ to clients worldwide">
      <defs>
        <clipPath id="globe-clip">
          <circle cx="445.5" cy="445.5" r="445" />
        </clipPath>
        <radialGradient id="globe-shade" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#f7f5f1" stopOpacity="0.9" />
        </radialGradient>
      </defs>
      <circle cx="445.5" cy="445.5" r="445" fill="url(#globe-shade)" stroke="#ebe6e1" />
      <g clipPath="url(#globe-clip)">
        <g ref={ref} style={{ transition: "transform 600ms cubic-bezier(.2,.7,.2,1)" }}>
          {landDots.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={Math.min(r, 5.4)} fill="#141414" opacity={0.55 + ((i * 37) % 45) / 100} />
          ))}
          {ENDPOINTS.map((e, i) => (
            <g key={i}>
              <path
                d={route(e)}
                fill="none"
                stroke="#f4511e"
                strokeWidth="1.8"
                strokeDasharray="2 5"
                strokeLinecap="round"
                className="motion-safe:animate-dash"
              />
              <circle cx={e.x} cy={e.y} r="4.4" fill="#fff" stroke="#f4511e" strokeWidth="1.8" />
            </g>
          ))}
          {/* plane flying out and back on the longest route */}
          <g>
            <path id="flight-path" d={route(ENDPOINTS[0])} fill="none" />
            <g>
              <path d="M0 -9 L3 -2 L11 2 L11 4 L3 2 L2 8 L5 10 L5 11 L0 10 L-5 11 L-5 10 L-2 8 L-3 2 L-11 4 L-11 2 L-3 -2 Z" fill="#141414" transform="rotate(90)" />
              <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;0.85;1" calcMode="linear">
                <mpath href="#flight-path" />
              </animateMotion>
            </g>
          </g>
          <circle cx={HUB.x} cy={HUB.y} r="16" fill="#f4511e" opacity="0.2" className="origin-center motion-safe:animate-ping2" style={{ transformBox: "fill-box" }} />
          <circle cx={HUB.x} cy={HUB.y} r="7.5" fill="#f4511e" />
          <g transform="translate(573 545)">
            <rect width="154" height="35.5" rx="17.75" fill="#141414" />
            <text x="22" y="22.5" fill="#fff" fontFamily="var(--font-geist-mono)" fontSize="12.5" letterSpacing="1.5">
              CMB · HQ
            </text>
          </g>
        </g>
      </g>
    </svg>
  );
}

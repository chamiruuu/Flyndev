"use client";

import { useState } from "react";
import { Arrow, Eyebrow, Plane } from "./ui";

const steps = [
  { code: "BRF", name: "Brief", text: "We listen first: your goals, your users and what success looks like, written down in plain language.", x: 7, y: 76 },
  { code: "PLN", name: "Flight plan", text: "Scope, sitemap and timeline agreed together, so everyone knows the route before we leave the gate.", x: 22, y: 58 },
  { code: "DSN", name: "Design", text: "Wireframes, then polished designs you can click through and comment on before anything is built.", x: 36, y: 70 },
  { code: "BLD", name: "Build", text: "Engineering in short sprints with a weekly update, so you always see the latest build in Hangar.", x: 51, y: 45 },
  { code: "TST", name: "Pre-flight checks", text: "Tested on phones, tablets and desktops. Speed, search basics, forms and payments all checked before anyone sees it.", x: 66, y: 55 },
  { code: "LNC", name: "Takeoff", text: "Launch day: domains, hosting and analytics switched on, with us watching every gauge.", x: 80, y: 34 },
  { code: "CRZ", name: "Cruise", text: "Aftercare, improvements and support once you are in the air. Thirty days of free fixes included.", x: 92, y: 24 },
];

/** smooth curve through the waypoints (Catmull-Rom → cubic Bézier), in a 100×100 box */
function curve(pts: { x: number; y: number }[]) {
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    d += ` C${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6} ${p2.x} ${p2.y}`;
  }
  return d;
}

export default function Process() {
  const [step, setStep] = useState(4);
  const s = steps[step];
  const flown = curve(steps.slice(0, step + 1));
  const ahead = curve(steps.slice(step));

  return (
    <section id="process" className="bg-cream py-20 sm:py-28 lg:py-[120px]">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-start">
          <div>
            <Eyebrow label="The flight plan" />
            <h2 className="h-display mt-4 text-[clamp(44px,5.6vw,72px)]">
              How Your Project <br className="hidden sm:block" />
              Takes <span className="accent">Flight.</span>
            </h2>
            <p className="lede mt-5 max-w-[661px]">
              Every successful journey starts with a clear flight plan. Our process is built around careful planning,
              thoughtful execution and continuous collaboration, keeping you informed and involved at every stage. From
              our first conversation to the final launch, every step has a purpose and a clear direction.
            </p>
          </div>
          <dl className="flex gap-6 sm:gap-10">
            {[
              ["Status", step < 5 ? "Pre-flight" : step === 5 ? "Takeoff" : "Cruising"],
              ["Altitude", `${(step * 6000).toLocaleString("en-US")} FT`],
              ["Waypoint", `${step + 1} / ${steps.length}`],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="label text-[10px]">{k}</dt>
                <dd className="mt-1 font-mono text-[15px] tabular-nums text-ink sm:text-[18px]">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-12 overflow-hidden rounded-[20px] border border-line bg-[#faf9f6]">
          <div className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted sm:px-5 sm:text-[11px]">
            <span>Route FD-001 · Idea → Launch</span>
            <span className="hidden md:inline">7 waypoints · Clear skies</span>
            <span>Waypoint {String(step + 1).padStart(2, "0")} / 07</span>
          </div>

          {/* map: scrolls sideways on small screens so waypoints stay readable */}
          <div className="overflow-x-auto">
            <div className="relative h-[320px] min-w-[760px] sm:h-[460px]">
              <Topo />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
                <path d={ahead} fill="none" stroke="#141414" strokeOpacity="0.4" strokeWidth="0.25" strokeDasharray="0.5 0.9" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 1.5 }} />
                <path d={flown} fill="none" stroke="#f4511e" vectorEffect="non-scaling-stroke" style={{ strokeWidth: 2.5, transition: "d .6s" }} />
              </svg>
              {steps.map((w, k) => {
                const done = k < step;
                const cur = k === step;
                return (
                  <button
                    key={w.code}
                    type="button"
                    onClick={() => setStep(k)}
                    aria-current={cur ? "step" : undefined}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 text-center"
                    style={{ left: `${w.x}%`, top: `${w.y}%` }}
                  >
                    <span
                      className={`relative mx-auto grid size-[34px] place-items-center rounded-full font-mono text-[11px] transition ${
                        cur
                          ? "bg-orange text-paper shadow-[0_0_0_8px_rgba(244,81,30,.18)]"
                          : done
                            ? "bg-ink text-paper"
                            : "border border-ink/60 bg-paper text-ink group-hover:border-ink"
                      }`}
                    >
                      {String(k + 1).padStart(2, "0")}
                    </span>
                    <span className="mt-2 block rounded bg-paper/80 px-2 py-1">
                      <span className="block font-mono text-[9.5px] tracking-[0.12em] text-muted">{w.code}</span>
                      <span className="block whitespace-nowrap text-[12.5px] font-medium text-ink">{w.name}</span>
                    </span>
                  </button>
                );
              })}
              {/* the plane sits just ahead of the current waypoint */}
              <div
                className="pointer-events-none absolute grid size-[34px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-line bg-paper transition-all duration-500"
                style={{ left: `${s.x}%`, top: `${s.y - 12}%` }}
                aria-hidden
              >
                <Plane className="size-[16px] rotate-90" />
              </div>
            </div>
          </div>

          <div className="grid gap-6 border-t border-line p-5 sm:p-8 lg:grid-cols-[1fr_360px] lg:items-end">
            <div className="flex gap-5 sm:gap-8">
              <span key={step} className="accent animate-[fadeUp_.4s_ease-out] text-[64px] leading-[0.9] sm:text-[88px]">
                {String(step + 1).padStart(2, "0")}
              </span>
              <div>
                <span className="label text-[10px]">Waypoint · {s.code}</span>
                <h3 className="mt-1 text-[24px] font-medium tracking-[-0.02em] sm:text-[30px]">{s.name}</h3>
                <p className="mt-2 max-w-[440px] text-[15px] leading-[1.55] text-muted">{s.text}</p>
              </div>
            </div>
            <div>
              <div className="flex gap-1">
                {steps.map((_, k) => (
                  <span key={k} className={`h-[3px] flex-1 rounded-full ${k < step ? "bg-ink" : k === step ? "bg-orange" : "bg-line"}`} />
                ))}
              </div>
              <span className="label mt-3 block text-[10px]">
                Step {String(step + 1).padStart(2, "0")} of 07
              </span>
              <div className="mt-5 flex gap-3">
                <button type="button" onClick={() => setStep((v) => Math.max(0, v - 1))} disabled={step === 0} aria-label="Previous waypoint" className="grid size-[48px] shrink-0 place-items-center rounded-full border border-line bg-paper disabled:opacity-40">
                  <Arrow className="size-4 rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => setStep((v) => (v + 1) % steps.length)}
                  className="group flex h-[48px] flex-1 items-center justify-between rounded-full bg-ink pl-5 pr-2 text-[14px] font-medium text-paper"
                >
                  {step === steps.length - 1 ? "Back to the gate" : "Next waypoint"}
                  <span className="grid size-[32px] place-items-center rounded-full bg-orange transition-transform group-hover:translate-x-0.5">
                    <Arrow className="size-4" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Decorative contour lines for the map background. */
function Topo() {
  return (
    <svg className="absolute inset-0 size-full" viewBox="0 0 1000 460" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <g fill="none" stroke="#141414" strokeOpacity="0.07">
        {Array.from({ length: 9 }).map((_, i) => (
          <ellipse key={`a${i}`} cx="330" cy="300" rx={60 + i * 34} ry={30 + i * 18} transform="rotate(-8 330 300)" />
        ))}
        {Array.from({ length: 7 }).map((_, i) => (
          <ellipse key={`b${i}`} cx="820" cy="140" rx={40 + i * 30} ry={26 + i * 20} transform="rotate(12 820 140)" />
        ))}
      </g>
      <g stroke="#141414" strokeOpacity="0.06">
        {[250, 500, 750].map((x) => <line key={x} x1={x} y1="0" x2={x} y2="460" />)}
        <line x1="0" y1="230" x2="1000" y2="230" />
      </g>
      <g fontFamily="var(--font-geist-mono)" fontSize="10" fill="#5f5853" fillOpacity="0.7" letterSpacing="1">
        {["FL350", "FL250", "FL150", "FL050"].map((t, i) => (
          <text key={t} x="955" y={70 + i * 100}>{t}</text>
        ))}
        <text x="745" y="40" fill="#f4511e" fillOpacity="0.8">LAUNCH CONTROL ZONE · SFC-FL350</text>
      </g>
      <circle cx="820" cy="150" r="130" fill="none" stroke="#f4511e" strokeOpacity="0.35" strokeDasharray="4 5" />
    </svg>
  );
}

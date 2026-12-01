"use client";

import { useState } from "react";
import { Eyebrow, Heading, Plane } from "./ui";

type Pass = {
  flight: string;
  client: string;
  type: string;
  sample?: boolean;
  from: [string, string];
  to: [string, string];
  route: string;
  gate: string;
  seat: string;
  status: string;
  blurb: string;
  tags: string[];
};

const passes: Pass[] = [
  {
    flight: "FLY-001",
    client: "Hangar",
    type: "Client portal",
    from: ["CMB", "Colombo"],
    to: ["POR", "Portal"],
    route: "Scattered emails → one portal",
    gate: "S1",
    seat: "1A",
    status: "Airborne",
    blurb: "Flyndev's own client portal. Every client sees their project's flight path, approvals, invoices and documents in one place.",
    tags: ["Live timeline", "One-click approvals", "Invoices & files"],
  },
  {
    flight: "FLY-002",
    client: "flyndev.com",
    type: "Website",
    from: ["CMB", "Colombo"],
    to: ["WEB", "Worldwide"],
    route: "Draft in Figma → live site",
    gate: "W2",
    seat: "2C",
    status: "Boarding",
    blurb: "The site you are on. A flight-deck themed studio site with a live radar, boarding passes and a flight-plan process map.",
    tags: ["Next.js", "Motion", "Responsive"],
  },
  {
    flight: "FLY-003",
    client: "Harbor Coffee",
    type: "Website",
    sample: true,
    from: ["CMB", "Colombo"],
    to: ["HBR", "Harbor"],
    route: "Paper menu → online ordering",
    gate: "W3",
    seat: "3B",
    status: "Sample",
    blurb: "Sample flight. A cafe website with a live menu, opening hours and simple online ordering for pickup.",
    tags: ["Menu CMS", "Ordering", "SEO"],
  },
  {
    flight: "FLY-004",
    client: "Meridian Logistics",
    type: "Automation",
    sample: true,
    from: ["CMB", "Colombo"],
    to: ["MRD", "Meridian"],
    route: "Spreadsheets → automated dispatch",
    gate: "A4",
    seat: "4D",
    status: "Sample",
    blurb: "Sample flight. Order intake, dispatch and customer notifications wired together so nobody retypes a shipment again.",
    tags: ["Integrations", "Workflows", "Dashboards"],
  },
];

export default function Projects() {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((v) => (v + d + passes.length) % passes.length);

  return (
    <section id="flights" className="py-20 sm:py-28 lg:py-[120px]">
      <div className="wrap text-center">
        <Eyebrow label="Flights" className="justify-center" />
        <Heading pre="Where we've " accent="been." className="mt-4 text-[clamp(44px,5.6vw,72px)]" />
        <p className="lede mx-auto mt-5 max-w-[671px]">
          A look at some of the projects we&apos;ve brought to life through thoughtful design, engineering and technology.
          Each one represents a unique challenge, a different perspective and a solution built with purpose.
        </p>
      </div>

      <div className="wrap mt-12">
        <div className="relative overflow-hidden rounded-[24px] bg-night px-3 pb-8 pt-10 sm:px-8 sm:pt-16 lg:px-16">
          <div
            className="relative mx-auto max-w-[1184px]"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(1);
              if (e.key === "ArrowLeft") go(-1);
            }}
          >
            {/* stack: passes behind the current one peek out above */}
            <div className="relative grid grid-cols-[minmax(0,1fr)]">
              {passes.map((p, k) => {
                const depth = (k - i + passes.length) % passes.length;
                return (
                  <div
                    key={p.flight}
                    className="col-start-1 row-start-1 transition-all duration-500 ease-[cubic-bezier(.2,.7,.2,1)]"
                    style={{
                      transform: `translateY(${-depth * 30}px) scale(${1 - depth * 0.035}) rotate(${depth === 0 ? 0 : (depth % 2 ? -0.6 : 0.5)}deg)`,
                      zIndex: passes.length - depth,
                      opacity: depth > 3 ? 0 : 1,
                      filter: depth ? `brightness(${1 - depth * 0.12})` : undefined,
                    }}
                    aria-hidden={depth !== 0}
                  >
                    <BoardingPass pass={p} front={depth === 0} />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-3 sm:gap-5">
            <button type="button" onClick={() => go(-1)} aria-label="Previous flight" className="grid size-[48px] place-items-center rounded-full border border-white/15 text-paper hover:border-white/40">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden><path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
            <div className="flex items-center gap-2">
              {passes.map((p, k) => (
                <button key={p.flight} type="button" onClick={() => setI(k)} aria-label={`Show ${p.flight}`} className="py-3">
                  <span className={`block h-[3px] rounded-full transition-all ${k === i ? "w-8 bg-orange sm:w-12" : "w-5 bg-white/15 sm:w-8"}`} />
                </button>
              ))}
            </div>
            <span className="whitespace-nowrap font-mono text-[13px] tracking-[0.1em] text-white/50">
              <span className="text-paper">{String(i + 1).padStart(2, "0")}</span> / {String(passes.length).padStart(2, "0")}
            </span>
            <button type="button" onClick={() => go(1)} aria-label="Next flight" className="grid size-[48px] place-items-center rounded-full border border-white/15 text-paper hover:border-white/40">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" aria-hidden><path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function BoardingPass({ pass: p, front }: { pass: Pass; front: boolean }) {
  return (
    <article className="overflow-hidden rounded-[16px] bg-[#fbf5ef] text-left shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)]">
      {/* header strip */}
      <div className="flex items-center justify-between gap-3 bg-[#ff5f00] px-4 py-[14px] font-mono text-[11px] uppercase tracking-[0.14em] text-ink sm:px-7 sm:text-[13px]">
        <span className="truncate">
          <span className="hidden sm:inline">Flyndev · Boarding pass </span>
          <b className="font-medium">{p.flight} · {p.client}</b>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {p.sample && <span className="rounded border border-ink/60 px-1.5 py-0.5 text-[10px]">Sample</span>}
          {p.type}
        </span>
      </div>

      <div className={`grid transition-opacity duration-300 md:grid-cols-[1fr_300px] ${front ? "opacity-100" : "opacity-0"}`}>
        <div className="dotted-grid relative px-4 py-6 sm:px-7 sm:py-7">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="font-display text-[44px] font-medium leading-none tracking-[-0.02em] sm:text-[60px]" style={{ fontFamily: "var(--font-geist)" }}>
                {p.from[0]}
              </div>
              <div className="label mt-1">{p.from[1]}</div>
            </div>
            <div className="mb-7 flex flex-1 items-center gap-2 text-orange">
              <span className="h-0 flex-1 border-t-2 border-dotted border-ink/40" />
              <Plane className="size-4 rotate-90" />
              <span className="h-0 flex-1 border-t-2 border-dotted border-ink/40" />
            </div>
            <div className="text-right">
              <div className="text-[44px] font-light leading-none tracking-[-0.02em] sm:text-[60px]">{p.to[0]}</div>
              <div className="label mt-1">{p.to[1]}</div>
            </div>
          </div>
          <p className="mt-6 font-mono text-[12px] uppercase tracking-[0.12em] text-ink-2 sm:text-[13px]">{p.route}</p>
          <dl className="mt-4 grid grid-cols-2 gap-4 border-y border-dashed border-ink/25 py-4 sm:grid-cols-4">
            {[
              ["Flight", p.flight],
              ["Gate", p.gate],
              ["Seat", p.seat],
              ["Status", p.status],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="label text-[10px]">{k}</dt>
                <dd className="mt-1 flex items-center gap-2 font-mono text-[14px] uppercase tracking-[0.06em] sm:text-[15px]">
                  {k === "Status" && <span className="size-[7px] rounded-full bg-orange/60" />}
                  {v}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 max-w-[640px] text-[15px] leading-[1.55] text-ink-2 sm:text-[16px]">{p.blurb}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {p.tags.map((t) => (
              <li key={t} className="rounded-full border border-ink/25 bg-paper/70 px-3 py-1 font-mono text-[12px] text-ink-2">
                {t}
              </li>
            ))}
          </ul>
        </div>

        {/* stub */}
        <div className="relative border-t border-dashed border-ink/25 p-4 sm:p-6 md:border-l md:border-t-0">
          <span className="absolute -left-[11px] -top-[11px] hidden size-[22px] rounded-full bg-night md:block" />
          <span className="absolute -bottom-[11px] -left-[11px] hidden size-[22px] rounded-full bg-night md:block" />
          <div className="rounded-xl bg-ink p-4 text-paper">
            <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.14em] text-white/60">
              <span className="size-[5px] rounded-full bg-orange" /> {p.client.toUpperCase()}
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[14px] font-medium">Client Project</span>
              <span className="rounded-full bg-orange px-3 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em]">{p.status}</span>
            </div>
            <div className="mt-3 h-[3px] rounded-full bg-white/10">
              <div className="h-full w-[65%] rounded-full bg-orange" />
            </div>
            <ul className="mt-3 space-y-1.5 font-mono text-[9.5px]">
              {[
                ["Flight plan · wireframes", "Cleared", "bg-[#3ccf7c]", "text-[#3ccf7c]"],
                ["Assembly · build", "En route", "bg-orange", "text-orange"],
                ["Test flight review", "Scheduled", "border border-white/40", "text-white/50"],
              ].map(([a, b, dot, col]) => (
                <li key={a} className="flex items-center justify-between rounded bg-white/5 px-2 py-1.5">
                  <span className="flex items-center gap-2">
                    <span className={`size-[6px] rounded-full ${dot}`} />
                    {a}
                  </span>
                  <span className={`uppercase ${col}`}>{b}</span>
                </li>
              ))}
            </ul>
          </div>
          <div
            className="mt-4 h-[40px]"
            aria-hidden
            style={{ background: "repeating-linear-gradient(90deg,#141414 0 2px,transparent 2px 4px,#141414 4px 5px,transparent 5px 8px,#141414 8px 11px,transparent 11px 13px)" }}
          />
          <a href="#contact" className="mt-4 flex items-center justify-between rounded bg-ink px-4 py-3 font-mono text-[12px] uppercase tracking-[0.14em] text-paper">
            View flight log <span aria-hidden>↗</span>
          </a>
        </div>
      </div>
    </article>
  );
}

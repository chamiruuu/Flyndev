"use client";

import { useEffect, useState } from "react";
import FlapText from "./ui/flap";
import { HQ, distanceKm, formatCoords, useVisitor } from "@/lib/visitor";

/* The remarks column: what the gate has to say, one line at a time. 14 characters at most. */
const REMARKS = ["NOW BOARDING", "CLEAR SKIES", "WINDOW SEAT", "BAGS OF IDEAS", "ENGINES WARM"];
const REMARK_TILES = 13;

/** This visit as a flight, on a small split-flap gate display: Colombo to the visitor, or WWW (worldwide) when they are in Colombo. */
export default function HeroBoard() {
  const visitor = useVisitor();
  const atHq = visitor ? distanceKm(HQ, visitor) < 60 : false;
  const [time, setTime] = useState("--:--");
  const [remark, setRemark] = useState(0);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const clock = setInterval(tick, 1000);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const words = reduce ? undefined : setInterval(() => !document.hidden && setRemark((r) => (r + 1) % REMARKS.length), 4000);
    return () => {
      clearInterval(clock);
      clearInterval(words);
    };
  }, []);

  const to = visitor ? (atHq ? "WWW" : visitor.code) : "···";
  const cells = [
    { label: "Flight", text: "FD001", pad: 5 },
    { label: "From", text: "CMB", pad: 3 },
    { label: "To", text: to, pad: 3 },
    { label: "Colombo", text: time, pad: 5 },
  ];

  return (
    <div className="mt-8 inline-block max-w-full lg:[@media(max-height:860px)]:mt-6 rounded-2xl border border-line bg-paper px-4 py-3 shadow-float">
      <p className="sr-only">
        Flight FD-001, from Colombo to {visitor ? (atHq ? "worldwide" : visitor.city) : "you"}. Now boarding.
      </p>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-3" aria-hidden title={visitor ? `Approximate location: ${visitor.city}, ${formatCoords(visitor.lat, visitor.lon)}` : undefined}>
        {cells.map((c) => (
          <span key={c.label} className={`flex flex-col gap-1.5 ${c.label === "Flight" ? "xl:max-[1399px]:hidden" : ""}`}>
            <span className="text-[11px] font-medium leading-none text-faint">{c.label}</span>
            <FlapText text={c.text} pad={c.pad} />
          </span>
        ))}
        <span className="flex flex-col gap-1.5">
          <span className="flex items-center gap-1.5 text-[11px] font-medium leading-none text-faint">
            <span className="relative size-[6px] rounded-full bg-orange">
              <span className="absolute inset-0 rounded-full bg-orange motion-safe:animate-ping2" />
            </span>
            Remarks
          </span>
          <FlapText text={REMARKS[remark]} pad={REMARK_TILES} />
        </span>
      </div>
    </div>
  );
}

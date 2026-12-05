"use client";

import { useEffect, useRef, useState } from "react";
import { Plane } from "./ui";
import FlapText from "./ui/flap";
import { HQ, distanceKm, formatCoords, useVisitor } from "@/lib/visitor";
import { onLoaderDone } from "@/lib/preloader";

/**
 * This visit as a flight, on split-flap tiles with no titles: flight number, Colombo to the visitor (or WWW,
 * worldwide, when they are in Colombo), the visitor's rough coordinates, and Colombo time to the hundredth.
 */
export default function HeroBoard() {
  const visitor = useVisitor();
  const atHq = visitor ? distanceKm(HQ, visitor) < 60 : false;
  const [time, setTime] = useState("··:··:··");
  const hundredths = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Colombo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let second = -1;
    const tick = () => {
      const d = new Date();
      if (d.getSeconds() !== second) {
        second = d.getSeconds();
        setTime(fmt.format(d));
      }
      if (still) {
        timer = setTimeout(tick, 1000 - d.getMilliseconds());
        return;
      }
      // The hundredths are too fast to flap, so they are written straight into their tile.
      if (hundredths.current) hundredths.current.textContent = String(Math.floor(d.getMilliseconds() / 10)).padStart(2, "0");
      raf = requestAnimationFrame(tick);
    };
    // the tiles flap in once the preloader lifts, so the flip is seen
    const stopWaiting = onLoaderDone(() => {
      raf = requestAnimationFrame(tick);
    });
    return () => {
      stopWaiting();
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  const to = visitor ? (atHq ? "WWW" : visitor.code) : "···";
  const coords = visitor ? formatCoords(visitor.lat, visitor.lon) : "··.·°· ··.·°·";

  return (
    <div className="mt-8 lg:[@media(max-height:860px)]:mt-6">
      <p className="sr-only">
        Flight FD-001, from Colombo to {visitor ? (atHq ? "worldwide" : visitor.city) : "you"}.
      </p>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2" aria-hidden>
        <FlapText slim text="FD-001" />
        <span className="flex items-center gap-2">
          <FlapText slim text="CMB" />
          <Plane className="size-[13px] rotate-90 text-orange" />
          <FlapText slim text={to} pad={3} />
        </span>
        <span className="flex" title={visitor ? `Approximate location: ${visitor.city}` : undefined}>
          <FlapText slim text={coords} />
        </span>
        <span className="flex items-center">
          <FlapText slim text={time} />
          <span className="w-[7px] text-center font-mono text-[12.5px] leading-none text-faint motion-reduce:hidden">:</span>
          <span
            ref={hundredths}
            className="grid h-[24px] w-[26px] place-items-center rounded-[3px] bg-gradient-to-b from-[#f4f6f6] from-50% to-[#e6e9eb] to-50% font-mono text-[12.5px] font-medium tabular-nums leading-none text-orange-ink motion-reduce:hidden"
          >
            ··
          </span>
        </span>
      </div>
    </div>
  );
}

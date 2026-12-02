"use client";

import { useEffect, useMemo, useState } from "react";
import { RouteGlobe, type GlobeTheme, type Place } from "./ui/route-globe";
import { Button, Eyebrow, Plane } from "./ui";
import { HQ, distanceKm, formatCoords, useVisitor } from "@/lib/visitor";

/** Live Colombo time, the flight clock on the boarding strip. */
function useColomboClock() {
  const [t, setT] = useState("--:--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Colombo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    let raf = 0;
    const tick = () => {
      const d = new Date();
      const cs = String(Math.floor(d.getMilliseconds() / 10)).padStart(2, "0");
      setT(`${fmt.format(d)}:${cs}`);
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  return t;
}

const PAPER: GlobeTheme = {
  ground: "#ffffff",
  land: "#141414",
  arc: "#f4511e",
  glow: "rgb(244 81 30 / 0.07)",
  text: "#141414",
  muted: "#5f5853",
};

const HUB: Place = { name: "Colombo", lon: HQ.lon, lat: HQ.lat };
const DESTINATIONS = [
  { name: "London", lon: -0.13, lat: 51.5 },
  { name: "Berlin", lon: 13.4, lat: 52.52 },
  { name: "Dubai", lon: 55.27, lat: 25.2 },
  { name: "Nairobi", lon: 36.82, lat: -1.29 },
  { name: "Singapore", lon: 103.82, lat: 1.35 },
  { name: "Tokyo", lon: 139.69, lat: 35.69 },
  { name: "Sydney", lon: 151.21, lat: -33.87 },
  { name: "New York", lon: -74.0, lat: 40.71 },
];
/** Distance from Colombo, rounded to 100 km: "8,700 km". */
const km = (p: { lat: number; lon: number }) => `${(Math.round(distanceKm(HQ, p) / 100) * 100).toLocaleString("en-US")} km`;

export default function Hero() {
  const clock = useColomboClock();
  const visitor = useVisitor();
  const atHq = visitor ? distanceKm(HQ, visitor) < 60 : false;

  // The visitor's city becomes one of the routes, tagged YOU; a nearby stock destination makes way for it.
  const places = useMemo<Place[]>(() => {
    const base = DESTINATIONS.filter((d) => !visitor || distanceKm(d, visitor) > 400).map((d) => ({ ...d, note: km(d) }));
    if (!visitor || atHq) return base;
    return [{ name: `${visitor.city} (you)`, lon: visitor.lon, lat: visitor.lat, note: km(visitor), tag: "YOU" }, ...base];
  }, [visitor, atHq]);

  const to = visitor ? visitor.code : "···";
  const coords = visitor ? formatCoords(visitor.lat, visitor.lon) : "··.·°· ··.·°·";

  return (
    <section id="top" className="relative flex flex-col justify-center overflow-hidden pb-12 pt-[104px] lg:min-h-[calc(100svh-50px)] lg:pb-12 lg:pt-[var(--nav-clear)]">
      <div className="wrap grid items-center gap-y-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-x-10">
        <div className="relative z-10">
          <Eyebrow label="Software development studio · Colombo to worldwide" />
          {/* A four-line livery stack. The longest line ("FOR TAKEOFF.") is 9.1x the font size wide,
              so these sizes keep every line inside its column from 360px to 1920px (measured). */}
          <h1 className="h-display mt-8 text-[clamp(33px,9.4vw,72px)] lg:text-[clamp(48px,4.75vw,78px)]">
            <span className="block">Your next</span>
            <span className="block">digital move</span>
            <span className="block">is cleared</span>
            <span className="block">
              for <span className="accent">takeoff.</span>
            </span>
          </h1>
          <p className="lede mt-8 !max-w-[32rem]">
            Every business has its own way of operating, its own challenges and its own opportunities. We take the time
            to understand what makes yours work, find where it can improve, and engineer software that makes a real
            difference.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/contact" label="Start your flight" />
            <Button href="/#route" label="See the flight path" variant="ghost" />
          </div>

          {/* Boarding strip: this visit as a flight, from Colombo HQ to wherever the visitor is. */}
          <div className="mt-12 inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-line bg-paper py-2 pl-3 pr-4 font-mono text-label text-faint">
            <span className="flex items-center gap-2 text-ink">
              <span className="relative grid size-[7px] place-items-center" aria-hidden>
                <span className="absolute inset-0 rounded-full bg-ok-dot motion-safe:animate-ping2" />
                <span className="size-[7px] rounded-full bg-ok-dot" />
              </span>
              FD-001
            </span>
            {atHq ? (
              <span className="text-ink">CMB · LOCAL FLIGHT</span>
            ) : (
              <span className="flex items-center gap-2 text-ink" aria-label={`Colombo to ${visitor?.city ?? "you"}`}>
                CMB <Plane className="size-[11px] rotate-90 text-orange" /> <span className="min-w-[3ch]">{to}</span>
              </span>
            )}
            <span className="hidden sm:inline" title={visitor ? `Approximate location of ${visitor.city}` : undefined}>
              {coords}
            </span>
            <span className="tabular-nums" suppressHydrationWarning>
              CMB {clock}
            </span>
          </div>
        </div>

        {/* Route globe: drag to spin; it turns slowly on its own. */}
        <div className="relative mx-auto aspect-square w-[min(100%,520px)] lg:mr-[-4%] lg:w-[min(100%,calc(100svh-160px),760px)]">
          <RouteGlobe hub={HUB} places={places} theme={PAPER} className="!absolute inset-0" />
          <div className="pointer-events-none absolute inset-x-0 bottom-[3%] flex justify-center">
            <span className="rounded-full bg-paper/85 px-3 py-1 font-mono text-micro uppercase text-faint backdrop-blur-sm">
              {places.length} live routes from CMB · drag to spin
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

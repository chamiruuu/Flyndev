"use client";

import { useMemo } from "react";
import { RouteGlobe, type GlobeTheme, type Place } from "./ui/route-globe";
import HeroBoard from "./HeroBoard";
import TechText from "./ui/TechText";
import { Button, Eyebrow } from "./ui";
import { HQ, distanceKm, useVisitor } from "@/lib/visitor";

const PAPER: GlobeTheme = {
  ground: "#ffffff",
  land: "#141414",
  arc: "#f4511e",
  glow: "rgb(20 20 20 / 0.03)",
  text: "#141414",
  muted: "#555b60",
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
  const visitor = useVisitor();
  const atHq = visitor ? distanceKm(HQ, visitor) < 60 : false;

  // The visitor's city becomes one of the routes, tagged YOU; a nearby stock destination makes way for it.
  const places = useMemo<Place[]>(() => {
    const base = DESTINATIONS.filter((d) => !visitor || distanceKm(d, visitor) > 400).map((d) => ({ ...d, note: km(d) }));
    if (!visitor || atHq) return base;
    return [{ name: `${visitor.city} (you)`, lon: visitor.lon, lat: visitor.lat, note: km(visitor), tag: "YOU" }, ...base];
  }, [visitor, atHq]);

  return (
    <section id="top" className="relative flex flex-col justify-center overflow-hidden pb-12 pt-[104px] lg:min-h-[calc(100svh-50px)] lg:pb-12 lg:pt-[var(--nav-clear)]">
      <div className="wrap grid items-center gap-y-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-x-10">
        <div className="relative z-10">
          {/* `hi` items enter on every load, after the preloader when it shows (globals.css) */}
          <Eyebrow label="Software development studio" from="Colombo" to="Worldwide" className="hi" />
          {/* Two lines, as in the Figma; phones break each line in two. The widest line is measured to fit
              its column at every size, and the height limit keeps the hero on one laptop screen. */}
          <h1 className="h-display mt-8 text-[clamp(46px,14.4vw,60px)] sm:text-[clamp(56px,8.6vw,84px)] lg:text-[clamp(44px,5.2vw,86px)]">
            <span className="hi hi-head block [--i:1]">
              Your next <span className="max-sm:block">digital move</span>
            </span>
            <span className="hi hi-head block [--i:2]">
              is cleared for{" "}
              <span className="max-sm:block">
                <TechText text="takeoff." className="accent" dashLength={4} dashGap={2} specks={15} clickKick />
              </span>
            </span>
          </h1>
          <p className="hi lede mt-8 !max-w-[32rem] [--i:3] lg:[@media(max-height:860px)]:mt-6">
            Every business has its own way of operating, its own challenges and its own opportunities. We take the time
            to understand what makes yours work, find where it can improve, and engineer software that makes a real
            difference.
          </p>
          <div className="hi mt-10 flex flex-wrap gap-3 [--i:4] lg:[@media(max-height:860px)]:mt-6 lg:max-xl:gap-y-0">
            <Button href="/contact" label="Start your flight" />
            <Button href="/#route" label="See the flight path" variant="ghost" className="lg:max-xl:!px-0" />
          </div>

          <div className="hi hi-panel [--i:5]">
            <HeroBoard />
          </div>
        </div>

        {/* Route globe: drag to spin; it turns slowly on its own. */}
        <div className="hi-globe relative mx-auto aspect-square w-[min(100%,520px)] lg:mr-[-4%] lg:w-[min(100%,calc(100svh-160px),760px)]">
          <RouteGlobe hub={HUB} places={places} theme={PAPER} className="!absolute inset-0 [--rg-bleed:-22%]" style={{ background: "transparent" }} />
        </div>
      </div>
    </section>
  );
}

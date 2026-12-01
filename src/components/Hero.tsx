"use client";

import { useEffect, useState } from "react";
import Globe from "./Globe";
import { Button, Eyebrow, Plane } from "./ui";

/** Live Colombo time, the flight clock under the CTAs. */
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

export default function Hero() {
  const clock = useColomboClock();
  return (
    <section
      id="top"
      className="relative overflow-hidden pb-14 pt-[110px] sm:pt-[140px] lg:min-h-[max(720px,min(64.6vw,1117px))] lg:pb-24 lg:pt-[clamp(200px,25.4vw,439px)]"
    >
      <div className="wrap relative z-10 lg:[&>*]:max-w-[min(829px,49vw)]">
        <Eyebrow label="Software development studio · Flying worldwide" />
        <h1 className="h-display mt-5 text-[clamp(44px,10vw,80px)] lg:text-[clamp(48px,5.55vw,96px)]">
          Your next digital move <br className="hidden sm:block" />
          is cleared for <span className="accent">takeoff.</span>
        </h1>
        <p className="mt-6 max-w-[824px] text-[17px] font-medium leading-[1.2] tracking-[-0.02em] text-muted sm:text-[20px]">
          Every business has its own way of operating, its own challenges and its own opportunities. We take the time to
          understand what makes your business work, identify where improvements can be made and engineer solutions that
          make a real difference. Through thoughtful problem-solving and technology, we help businesses simplify
          operations, unlock potential and build a stronger foundation for growth.
        </p>
        <div className="mt-9 flex flex-wrap gap-4">
          <Button href="#contact" label="Start your flight" />
          <Button href="#process" label="Our flight path" variant="ghost" />
        </div>
        <p className="mt-10 flex flex-wrap items-center gap-x-2 font-mono text-[11.5px] tracking-[0.12em] text-[#57534e]">
          <span className="size-[6px] rounded-full bg-[#22a55b]" aria-hidden />
          FD-001 · CMB <Plane className="size-[11px] rotate-90" /> LON · 51.5°N 0.1°W ·
          <span className="tabular-nums" suppressHydrationWarning>
            {clock}
          </span>
        </p>
      </div>

      {/* Globe: full-bleed on the right at desktop, centred under the copy on mobile. */}
      <div className="pointer-events-none relative mx-auto mt-10 w-[min(560px,112vw)] -translate-x-[3%] lg:absolute lg:left-[57.5%] lg:top-[clamp(120px,13vw,226px)] lg:mx-0 lg:mt-0 lg:w-[min(891px,51.5vw)] lg:translate-x-0">
        <Globe className="h-auto w-full" />
      </div>
    </section>
  );
}

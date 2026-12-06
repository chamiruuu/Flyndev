"use client";

import { usePathname } from "next/navigation";
import { useCallback, useRef } from "react";
import { Button, SectionLabel } from "@/components/ui";
import LostSky from "./LostSky";

/**
 * The 404 page's one screen: the dotted sky (LostSky) behind, the heading with the address that was asked
 * for, and the two ways home. Every tap on the sky is a go-around, counted under the sky.
 */
export default function LostInAirspace() {
  const path = usePathname() || "/";
  const countRef = useRef<HTMLSpanElement>(null);

  const onWord = useCallback((_word: string, count: number) => {
    if (countRef.current) countRef.current.textContent = String(count);
  }, []);

  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="lost-title">
      <LostSky onWord={onWord} />
      <div className="wrap relative z-10 grid min-h-[100svh] content-center gap-8 pb-16 pt-[104px] sm:pt-[120px] lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)] lg:gap-16">
        {/* the box the dotted word fills; on phones it sits above the words */}
        <div className="flex flex-col items-center lg:order-2">
          <div data-sky className="rg h-[30svh] min-h-[200px] w-full lg:h-[min(64vh,560px)]" />
          <p className="label mt-3 text-faint">
            Tap the sky to call a go-around · <span ref={countRef}>0</span>
          </p>
        </div>

        <div className="lg:order-1">
          <SectionLabel index="404" label="Off the radar" />
          <h1 id="lost-title" data-enter="head" className="h-display mt-6 text-[clamp(40px,4.6vw,68px)] sm:mt-8">
            Lost in <span className="accent">airspace.</span>
          </h1>
          <p data-enter="lift" className="lede mt-6">
            <span className="break-all font-mono text-[0.9em] text-ink">{path}</span> is not on any flight plan. FD 404 is
            holding while the tower looks for it.
          </p>
          <div data-enter="lift" className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button href="/" label="Back to the home page" />
            <Button href="/flights" label="See all flights" variant="ghost" />
          </div>
        </div>
      </div>
    </section>
  );
}

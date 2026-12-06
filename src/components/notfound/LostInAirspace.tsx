"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import { onLoaderDone } from "@/lib/preloader";
import { Button, SectionLabel } from "@/components/ui";
import LostSky from "./LostSky";

/**
 * The 404 page's one screen: the dotted sky (LostSky) behind, the heading, a radio exchange with the tower
 * that types itself out, and the two ways home. Every tap on the sky is a go-around, logged on the radio.
 * Without JavaScript the radio lines are simply there; with reduced motion they appear at once.
 */
const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export default function LostInAirspace() {
  const path = usePathname() || "/";
  const logRef = useRef<HTMLOListElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);

  const lines: [string, string][] = [
    ["FD 404", `Tower, FD 404. We have lost ${path}.`],
    ["Tower", "FD 404, negative. No route by that name on file."],
    ["FD 404", "Holding over the numbers. Request vectors."],
    ["Tower", "FD 404, cleared direct Home. Tap the sky for a go-around."],
  ];

  // type the exchange out once the page is on screen
  useEffect(() => {
    const log = logRef.current;
    if (!log || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const items = [...log.querySelectorAll<HTMLElement>("[data-say]")];
    const full = items.map((el) => el.textContent ?? "");
    const rows = items.map((el) => el.closest("li") as HTMLElement);
    items.forEach((el) => (el.textContent = ""));
    rows.forEach((r) => (r.style.visibility = "hidden"));
    const timers: number[] = [];
    const stop = onLoaderDone(() => {
      let t = 500;
      items.forEach((el, i) => {
        timers.push(window.setTimeout(() => (rows[i].style.visibility = ""), t));
        for (let c = 1; c <= full[i].length; c++) timers.push(window.setTimeout(() => (el.textContent = full[i].slice(0, c)), t + c * 22));
        t += full[i].length * 22 + 650;
      });
    });
    return () => {
      stop();
      timers.forEach(clearTimeout);
      items.forEach((el, i) => (el.textContent = full[i]));
      rows.forEach((r) => (r.style.visibility = ""));
    };
  }, []);

  // each go-around goes on the radio (kept to the latest few lines)
  const onWord = useCallback((word: string, count: number) => {
    if (countRef.current) countRef.current.textContent = String(count);
    const log = logRef.current;
    if (!log) return;
    const li = document.createElement("li");
    li.className = "grid grid-cols-[64px_minmax(0,1fr)] gap-3";
    const who = document.createElement("span");
    who.className = "font-mono text-micro leading-[22px] text-orange-ink";
    who.textContent = "FD 404";
    const say = document.createElement("span");
    say.className = "text-[14px] leading-[22px] text-ink";
    say.textContent = `Go-around ${count}, ${stamp()}. The board now reads ${word}.`;
    li.append(who, say);
    log.append(li);
    // drop whole lines off the top until the rest fit, so no line is ever cut in half
    // (the list is bottom-aligned, so overflow spills out of the top, where scrollHeight cannot see it)
    const top = log.getBoundingClientRect().top - 0.5;
    while (log.children.length > 1 && log.firstElementChild!.getBoundingClientRect().top < top) log.firstElementChild!.remove();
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
          <p data-enter="lift" className="lede mt-5">
            The page you asked for is not on any flight plan. FD 404 is holding while the tower looks for it.
          </p>

          <div data-enter="pop" className="mt-8 rounded-2xl border border-line bg-paper/90 p-5 shadow-float backdrop-blur-[2px]">
            <p className="flex items-center justify-between font-mono text-micro text-faint">
              <span>Tower · 118.40</span>
              <span className="text-orange-ink">Holding</span>
            </p>
            {/* fixed height: new lines push old ones out the top, so the buttons below never move */}
            <ol ref={logRef} className="mt-3 flex h-[212px] flex-col justify-end gap-1.5 overflow-hidden sm:h-[140px]">
              {lines.map(([who, say], i) => (
                <li key={i} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3">
                  <span className={`font-mono text-micro leading-[22px] ${who === "Tower" ? "text-faint" : "text-orange-ink"}`}>{who}</span>
                  <span data-say className="break-words text-[14px] leading-[22px] text-ink">
                    {say}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div data-enter="lift" className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Button href="/" label="Back to the home page" />
            <Button href="/flights" label="See all flights" variant="ghost" />
          </div>
        </div>
      </div>
    </section>
  );
}

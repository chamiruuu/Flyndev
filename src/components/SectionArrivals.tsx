"use client";

import { useEffect } from "react";
import { PAGE_EVENT } from "./SectionPager";

/**
 * A signature arrival for each home section, like the Hangar's doors (owner, 2026-12-16: "every section gets its
 * own arrival"). Each section's main visual is marked `data-arrive="<kind>"` and plays its arrival every time the
 * section is reached: as soon as the pager heads for it (`fd:page`), or when it scrolls into view on phones. It
 * re-arms once the visual has left the screen completely.
 *  - radar (Services): the scope opens like an iris from its centre
 *  - print (Flights): the boarding passes feed out from the top, as from a ticket printer
 *  - chart (Route): the chart is drawn in from left to right, the way the flight runs
 *  - clipboard (Why Flyndev): the checklist flips down onto the desk from its top edge
 *  - board (Stories): the arrivals board opens from its middle like a split-flap row
 * Transform, opacity and clip-path only; nothing with reduced motion or without JavaScript (then they simply show).
 * The first-view piece entrance (SectionEntrance.tsx) leaves these visuals to this file.
 */
const EASE = "cubic-bezier(.16,1,.3,1)";
const ARRIVALS: Record<string, { frames: Keyframe[]; duration: number; origin?: string }> = {
  radar: {
    frames: [
      { clipPath: "circle(0% at 50% 50%)", transform: "scale(.94)", opacity: 0.4 },
      { clipPath: "circle(80% at 50% 50%)", transform: "none", opacity: 1 },
    ],
    duration: 1200,
  },
  print: {
    frames: [
      { clipPath: "inset(0 -12% 100% -12%)", transform: "translateY(-36px)" },
      { clipPath: "inset(0 -12% 55% -12%)", transform: "translateY(-16px)", offset: 0.45 },
      { clipPath: "inset(-12% -12% -12% -12%)", transform: "none" },
    ],
    duration: 1300,
  },
  chart: {
    frames: [
      { clipPath: "inset(0 100% 0 0 round 24px)", opacity: 0.5 },
      { clipPath: "inset(0 0 0 0 round 24px)", opacity: 1 },
    ],
    duration: 1100,
  },
  clipboard: {
    frames: [
      { transform: "perspective(1400px) rotateX(-72deg)", opacity: 0 },
      { transform: "perspective(1400px) rotateX(7deg)", opacity: 1, offset: 0.62 },
      { transform: "perspective(1400px) rotateX(0deg)", opacity: 1 },
    ],
    duration: 1250,
    origin: "50% 0",
  },
  board: {
    frames: [
      { clipPath: "inset(50% 0 50% 0 round 24px)", transform: "scaleY(.9)" },
      { clipPath: "inset(0 0 0 0 round 24px)", transform: "none" },
    ],
    duration: 1050,
  },
};

export default function SectionArrivals() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return undefined;
    const played = new Set<HTMLElement>();
    const running = new Map<HTMLElement, Animation>();

    const play = (el: HTMLElement, delay: number) => {
      if (played.has(el)) return;
      const spec = ARRIVALS[el.dataset.arrive ?? ""];
      if (!spec) return;
      played.add(el);
      running.get(el)?.cancel();
      if (spec.origin) el.style.transformOrigin = spec.origin;
      const a = el.animate(spec.frames, { duration: spec.duration, delay, easing: EASE, fill: "backwards" });
      running.set(el, a);
      a.finished.then(
        () => {
          a.cancel();
          if (spec.origin) el.style.transformOrigin = "";
          running.delete(el);
        },
        () => {},
      );
    };

    // the pager names the section before it moves: start while it glides in
    // some sections swap their markup after hydrating (the route chart), so look the visuals up fresh each time
    const onPage = (ev: Event) => {
      sync();
      const section = (ev as CustomEvent<HTMLElement>).detail;
      section.querySelectorAll<HTMLElement>("[data-arrive]").forEach((el) => play(el, 180));
    };
    window.addEventListener(PAGE_EVENT, onPage);

    const io = new IntersectionObserver(
      (list) => {
        for (const it of list) {
          const el = it.target as HTMLElement;
          if (!it.isIntersecting) played.delete(el); // fully gone: arm it for the next visit
          else play(el, 0); // starts as its first pixels come in, so it is never seen before its arrival
        }
      },
      { threshold: 0 },
    );
    const seen = new Set<HTMLElement>();
    function sync() {
      document.querySelectorAll<HTMLElement>("[data-arrive]").forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        io.observe(el);
      });
    }
    sync();
    const later = setTimeout(sync, 1500);

    return () => {
      window.removeEventListener(PAGE_EVENT, onPage);
      clearTimeout(later);
      io.disconnect();
      running.forEach((a) => a.cancel());
    };
  }, []);
  return null;
}

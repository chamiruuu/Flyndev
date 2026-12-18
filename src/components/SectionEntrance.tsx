"use client";

import { useEffect } from "react";

/**
 * Scroll-in reveals for the home sections (owner, 2026-12-18: "more cinematic, modern, minimal and professional",
 * "each should have its own unique"; earlier blur/pop entrances and per-visit wipes, prints and flips were dropped).
 *
 * One shared grammar, played once per section per page view as it scrolls in:
 *  - headings slide up from behind their own bottom edge, as one piece (never split into words: the owner saw
 *    words arrive separately and snap, 2026-12-05);
 *  - text and labels fade up a little; panels rise a little; list rows fade up one after another.
 * One slow easing, no blur, no scale, no overshoot.
 *
 * Each section's main visual is marked `data-sig="<kind>"`, kept out of the shared grammar, and gets its own moment:
 *  - radar (Services): the range rings draw themselves, then the contacts come up one by one
 *  - passes (Flights): the boarding passes are dealt onto the stack, back pass first, front pass last
 *  - hangar (Hangar): just a fade; the doors themselves open in Hangar.tsx
 *  - checklist (Why Flyndev): the panel settles; the ticks are drawn row by row by usePreflightChecklist
 *  - board (Stories): the board settles, its rows come in one by one, the tuner needle sweeps in (RadioTuner.tsx)
 * The route chart draws its own flight path (RouteMap.tsx).
 *
 * Web Animations only (transform, translate, opacity, clip-path, stroke-dasharray), cancelled when done; nothing in
 * the DOM is rewritten. Nothing happens with reduced motion or without JavaScript, and a section already being read
 * when the page opens is left alone.
 */
const IDS = ["services", "flights", "route", "hangar", "about", "stories"];
const EASE = "cubic-bezier(.22,1,.36,1)";
const STEP = 90; // ms between pieces

const visible = (e: Element) => {
  const r = e.getBoundingClientRect();
  const cs = getComputedStyle(e);
  return r.width > 4 && r.height > 4 && cs.position !== "absolute" && cs.position !== "fixed" && cs.display !== "none";
};

/** The pieces of a section, in reading order: header parts one by one, big blocks split one level. */
function pieces(section: HTMLElement) {
  let root: Element = section;
  for (let kids = [...root.children].filter(visible); kids.length === 1; kids = [...root.children].filter(visible)) root = kids[0];
  const out: HTMLElement[] = [];
  const add = (el: HTMLElement, depth: number) => {
    if (el.tagName === "H2" || el.hasAttribute("data-sig")) return void out.push(el);
    const kids = [...el.children].filter(visible) as HTMLElement[];
    if (el.querySelector("h2, [data-sig]") || (depth < 2 && kids.length >= 2 && el.getBoundingClientRect().height > 360)) {
      kids.forEach((k) => add(k, depth + 1));
      return;
    }
    if (el.getBoundingClientRect().height > window.innerHeight * 1.4) return; // pinned or very tall: leave it
    out.push(el);
  };
  ([...root.children].filter(visible) as HTMLElement[]).forEach((c) => add(c, 0));
  return out;
}

type Kind = "head" | "lift" | "panel" | "row";
const kindOf = (el: HTMLElement): Kind => {
  if (el.tagName === "H2") return "head";
  if (el.tagName === "LI") return "row";
  return el.getBoundingClientRect().height >= 120 ? "panel" : "lift";
};

const FRAMES: Record<Kind, Keyframe[]> = {
  // a mask reveal: the heading moves up by its own height while the clip keeps its bottom edge fixed, so it
  // slides out from behind a line; the clip ends past the box so italic overhangs and descenders are never cut
  head: [
    { transform: "translateY(100%)", clipPath: "inset(0 -10% 100% -10%)" },
    { transform: "none", clipPath: "inset(-30% -10% -30% -10%)" },
  ],
  lift: [
    { opacity: 0, transform: "translateY(14px)" },
    { opacity: 1, transform: "none" },
  ],
  panel: [
    { opacity: 0, transform: "translateY(28px)" },
    { opacity: 1, transform: "none" },
  ],
  row: [
    { opacity: 0, transform: "translateY(10px)" },
    { opacity: 1, transform: "none" },
  ],
};
const DURATION: Record<Kind, number> = { head: 1200, lift: 1000, panel: 1200, row: 900 };

type Run = (el: Element, frames: Keyframe[], opts: KeyframeAnimationOptions) => void;

/** Each section's own moment, started at `at` ms with its root `el`. Children use fill "backwards" so they stay
 *  hidden through their delay and hand back to their own styles (inline opacity, CSS stack transforms) after. */
const SIGNATURES: Record<string, (el: HTMLElement, at: number, run: Run) => void> = {
  radar(el, at, run) {
    run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: at });
    el.querySelectorAll("[data-sig-ring]").forEach((c, i) =>
      run(c, [{ strokeDasharray: "0 1" }, { strokeDasharray: "1 0" }], { duration: 1600, delay: at + 200 + i * 180 }),
    );
    el.querySelectorAll("[data-sig-blip]").forEach((b, i) =>
      run(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: at + 1100 + i * 110 }),
    );
  },
  passes(el, at, run) {
    const passes = [...el.querySelectorAll<HTMLElement>("[data-sig-pass]")].sort(
      (a, b) => Number(b.dataset.sigPass) - Number(a.dataset.sigPass), // back of the stack first, front last
    );
    passes.forEach((p, i) =>
      run(p, [{ opacity: 0, translate: "0 72px" }, { opacity: 1, translate: "0 0" }], { duration: 1200, delay: at + i * 150 }),
    );
  },
  hangar(el, at, run) {
    run(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, delay: at });
  },
  checklist(el, at, run) {
    run(el, [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], { duration: 1200, delay: at });
  },
  board(el, at, run) {
    run(el, [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }], { duration: 1200, delay: at });
    el.querySelectorAll("ul > li").forEach((li, i) =>
      run(li, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 900, delay: at + 350 + i * 110 }),
    );
  },
};

export default function SectionEntrance() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return undefined;

    type Entry = { section: HTMLElement; items: HTMLElement[]; holds: Animation[]; done: boolean };
    const entries: Entry[] = [];
    const running = new Set<Animation>();

    for (const id of IDS) {
      const section = document.getElementById(id);
      // already being read (reload part-way down, anchor link): leave it; a section only peeking in still waits
      if (!section || section.getBoundingClientRect().top < window.innerHeight * 0.6) continue;
      const items = pieces(section);
      // hold every piece hidden until its section arrives (a paused animation, so no inline styles)
      const holds = items.map((el) => {
        const a = el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: 1, fill: "both" });
        a.pause();
        return a;
      });
      entries.push({ section, items, holds, done: false });
    }

    const run: Run = (el, frames, opts) => {
      const a = el.animate(frames, { easing: EASE, fill: "backwards", ...opts });
      running.add(a);
      a.finished.then(
        () => {
          a.cancel(); // hand the element back to its own styles
          running.delete(a);
        },
        () => running.delete(a),
      );
    };

    const play = (e: Entry) => {
      if (e.done) return;
      e.done = true;
      e.holds.forEach((a) => a.cancel());
      e.items.forEach((el, i) => {
        const at = Math.min(i, 9) * STEP;
        const sig = el.dataset.sig;
        if (sig && SIGNATURES[sig]) return SIGNATURES[sig](el, at, run);
        const kind = kindOf(el);
        run(el, FRAMES[kind], { duration: DURATION[kind], delay: at });
      });
    };

    const bySection = new Map(entries.map((e) => [e.section, e]));
    const io = new IntersectionObserver(
      (list) => {
        for (const it of list) {
          const e = bySection.get(it.target as HTMLElement);
          if (e && it.isIntersecting) {
            play(e);
            io.unobserve(it.target);
          }
        }
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    entries.forEach((e) => io.observe(e.section));

    return () => {
      io.disconnect();
      entries.forEach((e) => e.holds.forEach((a) => a.cancel()));
      running.forEach((a) => a.cancel());
    };
  }, []);

  return null;
}

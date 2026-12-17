"use client";

import { useEffect } from "react";
import { PAGE_EVENT } from "./SectionPager";

/**
 * First-scroll entrance for the home sections (owner, 2026-12-05: "fade in, pop in, but modern and unique";
 * a scan-line version was rejected as ugly). When a section first comes into view its pieces arrive one
 * after another:
 *  - the heading rises as one piece from a soft blur, uncovered from the bottom up;
 *  - short text and labels lift out of a blur;
 *  - cards and panels pop: up from a little smaller, overshoot a hair, settle;
 *  - list rows glide in from the left.
 * Headings are never split into words: the owner saw "What we" and "fly." arrive separately and the line
 * snap into place afterwards (2026-12-05). Nothing in the DOM is rewritten; every element keeps its text.
 * With section paging (SectionPager.tsx) a section starts the moment the pager heads for it.
 * Once per section per page view, Web Animations only (transform, opacity, filter, clip-path), cancelled
 * when done. Nothing happens with reduced motion or without JavaScript, and a section already being read
 * when the page opens is left alone.
 */
const IDS = ["services", "flights", "route", "hangar", "about", "stories"];
const EASE = "cubic-bezier(.16,1,.3,1)"; // expo out
const STEP = 85; // ms between pieces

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
    if (el.tagName === "H2") return void out.push(el);
    const kids = [...el.children].filter(visible) as HTMLElement[];
    if (el.querySelector("h2") || (depth < 2 && kids.length >= 2 && el.getBoundingClientRect().height > 360)) {
      kids.forEach((k) => add(k, depth + 1));
      return;
    }
    if (el.getBoundingClientRect().height > window.innerHeight * 1.4) return; // pinned or very tall: leave it
    out.push(el);
  };
  ([...root.children].filter(visible) as HTMLElement[]).forEach((c) => add(c, 0));
  // a section's signature visual has its own arrival (SectionArrivals.tsx)
  return out.filter((el) => !el.closest("[data-arrive]") && !el.querySelector("[data-arrive]"));
}

type Kind = "head" | "lift" | "pop" | "row";
const kindOf = (el: HTMLElement): Kind => {
  if (el.tagName === "H2") return "head";
  if (el.tagName === "LI") return "row";
  return el.getBoundingClientRect().height >= 120 ? "pop" : "lift";
};

const FRAMES: Record<Kind, Keyframe[]> = {
  // the whole heading, accent word included, rises together; the clip opens past the box so italic
  // overhangs and descenders are never cut
  head: [
    { opacity: 0, transform: "translateY(36px)", filter: "blur(10px)", clipPath: "inset(0 -10% 100% -10%)" },
    { opacity: 1, transform: "none", filter: "blur(0)", clipPath: "inset(-30% -10% -30% -10%)" },
  ],
  lift: [
    { opacity: 0, transform: "translateY(18px)", filter: "blur(8px)" },
    { opacity: 1, transform: "none", filter: "blur(0)" },
  ],
  row: [
    { opacity: 0, transform: "translateX(-28px)", filter: "blur(6px)" },
    { opacity: 1, transform: "none", filter: "blur(0)" },
  ],
  pop: [
    { opacity: 0, transform: "translateY(44px) scale(.93)", filter: "blur(10px)" },
    { opacity: 1, transform: "translateY(-3px) scale(1.008)", filter: "blur(0)", offset: 0.62 },
    { opacity: 1, transform: "none", filter: "blur(0)" },
  ],
};
const DURATION: Record<Kind, number> = { head: 1050, lift: 900, row: 800, pop: 1150 };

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

    const play = (e: Entry) => {
      if (e.done) return;
      e.done = true;
      e.holds.forEach((a) => a.cancel());
      e.items.forEach((el, i) => {
        const kind = kindOf(el);
        const a = el.animate(FRAMES[kind], { duration: DURATION[kind], delay: Math.min(i, 9) * STEP, easing: EASE, fill: "both" });
        running.add(a);
        a.finished.then(
          () => {
            a.cancel(); // hand the element back to its own styles
            running.delete(a);
          },
          () => running.delete(a),
        );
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

    // With section paging (SectionPager.tsx) the pager says where it is going before it moves: start that
    // section's entrance then, so its pieces arrive while the page glides in instead of after.
    const onPage = (ev: Event) => {
      const e = bySection.get((ev as CustomEvent<HTMLElement>).detail);
      if (e) {
        play(e);
        io.unobserve(e.section);
      }
    };
    window.addEventListener(PAGE_EVENT, onPage);

    return () => {
      window.removeEventListener(PAGE_EVENT, onPage);
      io.disconnect();
      entries.forEach((e) => e.holds.forEach((a) => a.cancel()));
      running.forEach((a) => a.cancel());
    };
  }, []);

  return null;
}

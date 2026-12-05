"use client";

import { useEffect } from "react";

/**
 * First-scroll entrance for the home sections (owner, 2026-12-05: "fade in, pop in, but modern and unique";
 * a scan-line version was rejected as ugly). When a section first comes into view its pieces arrive one
 * after another:
 *  - the heading's words rise out of a mask, each from a soft blur, with a slight tilt;
 *  - short text and labels lift out of a blur;
 *  - cards and panels pop: up from a little smaller, overshoot a hair, settle;
 *  - list rows glide in from the left.
 * Once per section per page view, Web Animations only (transform, opacity, filter), cleaned up when done.
 * Nothing happens with reduced motion or without JavaScript, and sections already on screen are left alone.
 * The heading split borrows React's text nodes while it runs and puts the very same nodes back.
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
  return out;
}

type Kind = "words" | "lift" | "pop" | "row";
const kindOf = (el: HTMLElement): Kind => {
  if (el.tagName === "H2") return "words";
  if (el.tagName === "LI") return "row";
  return el.getBoundingClientRect().height >= 120 ? "pop" : "lift";
};

const FRAMES: Record<Exclude<Kind, "words">, Keyframe[]> = {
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
const DURATION: Record<Exclude<Kind, "words">, number> = { lift: 900, row: 800, pop: 1150 };

/** Wrap each word of a heading in a mask; returns the inner word spans and a restore. */
function splitWords(h: HTMLElement) {
  h.setAttribute("aria-label", (h.textContent ?? "").replace(/\s+/g, " ").trim());
  const swaps: { original: Text; added: Node[] }[] = [];
  const words: HTMLSpanElement[] = [];
  const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const node of texts) {
    if (!node.data.trim()) continue;
    const added: Node[] = [];
    for (const part of node.data.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        added.push(document.createTextNode(part));
        continue;
      }
      const mask = document.createElement("span");
      mask.className = "wm";
      mask.setAttribute("aria-hidden", "true");
      const word = document.createElement("span");
      word.className = "wi";
      word.textContent = part;
      mask.append(word);
      words.push(word);
      added.push(mask);
    }
    node.before(...added);
    node.remove();
    swaps.push({ original: node, added });
  }
  const restore = () => {
    for (const { original, added } of swaps) {
      if (!added[0]?.parentNode) continue;
      added[0].parentNode.insertBefore(original, added[0]);
      for (const n of added) n.parentNode?.removeChild(n);
    }
    h.removeAttribute("aria-label");
  };
  return { words, restore };
}

export default function SectionEntrance() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return undefined;

    type Entry = { section: HTMLElement; items: HTMLElement[]; holds: Animation[]; done: boolean };
    const entries: Entry[] = [];
    const running = new Set<Animation>();
    const restores: (() => void)[] = [];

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
      let i = 0;
      for (const el of e.items) {
        const kind = kindOf(el);
        if (kind === "words") {
          const { words, restore } = splitWords(el);
          restores.push(restore);
          const base = i * STEP;
          let last: Animation | null = null;
          words.forEach((w, j) => {
            last = w.animate(
              [
                { transform: "translateY(105%) rotate(5deg)", filter: "blur(6px)", opacity: 0 },
                { transform: "none", filter: "blur(0)", opacity: 1 },
              ],
              { duration: 1000, delay: base + j * 55, easing: EASE, fill: "both" },
            );
            running.add(last);
          });
          if (last) (last as Animation).finished.then(restore, restore);
          i += 2;
          continue;
        }
        const a = el.animate(FRAMES[kind], { duration: DURATION[kind], delay: Math.min(i, 9) * STEP, easing: EASE, fill: "both" });
        running.add(a);
        a.finished.then(
          () => {
            a.cancel(); // hand the element back to its own styles
            running.delete(a);
          },
          () => running.delete(a),
        );
        i++;
      }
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
      restores.forEach((r) => r());
    };
  }, []);

  return null;
}

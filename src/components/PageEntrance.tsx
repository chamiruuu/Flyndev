"use client";

import { useEffect } from "react";
import { onLoaderDone } from "@/lib/preloader";

/**
 * Entrance motion for the inner pages, in the same calm language as the home page's SectionEntrance, plus a few
 * moments of their own. The page's <main> carries data-entrance so globals.css can hold the pieces before paint. Mark an element with data-enter="<kind>" and it arrives the first time it scrolls into view;
 * elements that arrive together are staggered in reading order. data-delay="<ms>" adds a fixed delay.
 *
 * Kinds: head (headings), lift (text), pop (cards and panels), row (list rows), draw (an SVG line drawn left to
 * right), grow (a bar growing up), drop (a tag dropping onto the belt; uses `translate`, so an element's own
 * `transform`, such as a rotation, is left alone).
 *
 * Web Animations only, cancelled when done, so the DOM and styles are never rewritten. Nothing happens with
 * reduced motion or without JavaScript: every element is visible by default.
 */
const EASE = "cubic-bezier(.22,1,.36,1)";
const STEP = 90;

type Kind = "head" | "lift" | "pop" | "row" | "draw" | "grow" | "drop";

// The home page grammar (SectionEntrance): headings slide up from behind their own bottom edge, text fades up 14px,
// panels rise 28px, rows fade up 10px. No blur, scale or overshoot (owner, 2026-12-18).
const FRAMES: Record<Kind, Keyframe[]> = {
  head: [
    { transform: "translateY(100%)", clipPath: "inset(0 -10% 100% -10%)" },
    { transform: "none", clipPath: "inset(-30% -10% -30% -10%)" },
  ],
  lift: [
    { opacity: 0, transform: "translateY(14px)" },
    { opacity: 1, transform: "none" },
  ],
  row: [
    { opacity: 0, transform: "translateY(10px)" },
    { opacity: 1, transform: "none" },
  ],
  pop: [
    { opacity: 0, transform: "translateY(28px)" },
    { opacity: 1, transform: "none" },
  ],
  draw: [{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% 0 -20% 0)" }],
  grow: [
    { transform: "scaleY(0)", opacity: 0 },
    { transform: "scaleY(1)", opacity: 1 },
  ],
  drop: [
    { translate: "0 -60px", opacity: 0 },
    { translate: "0 0", opacity: 1 },
  ],
};
const DURATION: Record<Kind, number> = { head: 1200, lift: 1000, row: 900, pop: 1200, draw: 1700, grow: 900, drop: 1100 };
const EASING: Partial<Record<Kind, string>> = { draw: "cubic-bezier(.45,0,.2,1)" };
// globals.css holds [data-enter] pieces from first paint until this is set, so nothing shows and then vanishes
const ready = () => document.documentElement.classList.add("enter-ready");

export default function PageEntrance() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      ready();
      return undefined;
    }

    // only what is displayed now: a phone-only or desktop-only piece is left alone, so a later resize never
    // reveals something still held hidden
    const els = [...document.querySelectorAll<HTMLElement>("[data-enter]")].filter((el) => el.getClientRects().length > 0);
    const order = new Map(els.map((el, i) => [el, i]));
    // hold each element hidden until it arrives (a paused animation, so no inline styles to clean up)
    const holds = new Map(
      els.map((el) => {
        const kind = el.dataset.enter as Kind;
        const a = el.animate([FRAMES[kind][0], FRAMES[kind][0]], { duration: 1, fill: "both" });
        a.pause();
        return [el, a] as const;
      }),
    );
    ready();
    const running = new Set<Animation>();

    const play = (batch: HTMLElement[]) => {
      batch
        .sort((a, b) => order.get(a)! - order.get(b)!)
        .forEach((el, i) => {
          const kind = el.dataset.enter as Kind;
          holds.get(el)?.cancel();
          holds.delete(el);
          const extra = Number(el.dataset.delay) || 0;
          const stagger = kind === "grow" || el.dataset.delay ? 0 : Math.min(i, 8) * STEP;
          const a = el.animate(FRAMES[kind], {
            duration: DURATION[kind],
            delay: stagger + extra,
            easing: EASING[kind] ?? EASE,
            fill: "both",
          });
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

    const io = new IntersectionObserver(
      (list) => {
        const batch = list.filter((it) => it.isIntersecting).map((it) => it.target as HTMLElement);
        batch.forEach((el) => io.unobserve(el));
        if (batch.length) play(batch);
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    // a fast fling or a chapter link can jump past pieces without them ever being seen: anything already
    // scrolled past is simply shown, so nothing waits hidden above the reader
    let raf = 0;
    const sweep = () => {
      raf = 0;
      holds.forEach((a, el) => {
        if (el.getBoundingClientRect().bottom < 0) {
          a.cancel();
          holds.delete(el);
          io.unobserve(el);
        }
      });
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(sweep);
    };

    // wait for the preloader to lift (first visit) so the first screen plays where it can be seen
    const stop = onLoaderDone(() => {
      els.forEach((el) => io.observe(el));
      window.addEventListener("scroll", onScroll, { passive: true });
      sweep();
    });

    return () => {
      document.documentElement.classList.remove("enter-ready"); // the next page holds its own pieces again
      stop();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      io.disconnect();
      holds.forEach((a) => a.cancel());
      running.forEach((a) => a.cancel());
    };
  }, []);

  return null;
}

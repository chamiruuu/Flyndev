"use client";

import { useEffect } from "react";

/**
 * First-scroll entrance for the home sections (owner, 2026-12-05: "think of a crazy way"): scan to clear.
 * Each section below the fold waits empty behind a thin orange gate line tagged "SVC · hold". When it comes
 * into view the line sweeps down like a radar scan and the section is revealed behind it, with a running
 * readout; as the line reaches a heading, its letters flip through random characters like a departure board
 * and settle. Once per section per page view. Nothing happens with reduced motion or without JavaScript, and
 * sections already on screen when the page opens are left alone.
 *
 * The heading flip borrows React's text nodes for about a second and puts the very same nodes back.
 */
const SECTIONS: [id: string, code: string, scan: boolean][] = [
  ["services", "SVC", true],
  ["flights", "FLT", true],
  ["route", "RTE", false], // pinned and several screens tall: heading only
  ["hangar", "HGR", true],
  ["about", "WHY", true],
  ["stories", "ARR", true],
];
const SPEED = 760; // px per second after a short ease-in: about 1.3 s for a one-screen section
const PARK = 28; // where the gate line waits, inside the section's top padding
const GLYPHS = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789#/+";
const rand = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

type Cell = { el: HTMLSpanElement; ch: string; at: number; flips: number; done: boolean };

/** Split a heading into flip cells; returns a runner and a restore. */
function prepareHeading(h: HTMLElement) {
  const label = (h.textContent ?? "").replace(/\s+/g, " ").trim();
  h.setAttribute("aria-label", label);
  const swaps: { original: Text; added: Node[] }[] = [];
  const cells: Cell[] = [];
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
      const word = document.createElement("span");
      word.className = "fw";
      for (const ch of part) {
        const el = document.createElement("span");
        el.className = "fl";
        el.textContent = ch;
        word.append(el);
        cells.push({ el, ch, at: 0, flips: 3 + Math.floor(Math.random() * 4), done: false });
      }
      added.push(word);
    }
    node.before(...added);
    node.remove();
    swaps.push({ original: node, added });
  }
  // lock each cell to its letter's width so the scramble never reflows the line
  for (const c of cells) c.el.style.width = `${c.el.getBoundingClientRect().width}px`;
  for (const c of cells) {
    c.el.textContent = rand();
    c.el.style.opacity = "0.35";
  }
  const restore = () => {
    for (const { original, added } of swaps) {
      added[0]?.parentNode?.insertBefore(original, added[0]);
      for (const n of added) n.parentNode?.removeChild(n);
    }
    h.removeAttribute("aria-label");
  };
  return { cells, restore };
}

export default function SectionEntrance() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return undefined;

    type Run = {
      section: HTMLElement;
      code: string;
      scan: boolean;
      overlay?: HTMLDivElement;
      tag?: HTMLSpanElement;
      heads: { el: HTMLElement; top: number; started: boolean; cells: Cell[]; restore: () => void }[];
      y: number;
      t0: number;
      last: number;
      height: number;
      running: boolean;
      finished: boolean;
      restorePos: string | null;
    };
    const runs: Run[] = [];
    const active = new Set<Run>();
    let raf = 0;

    const finish = (r: Run) => {
      r.finished = true;
      active.delete(r);
      r.section.style.clipPath = "";
      if (r.restorePos !== null) r.section.style.position = r.restorePos;
      if (r.overlay) {
        const o = r.overlay;
        o.style.opacity = "0";
        window.setTimeout(() => o.remove(), 400);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      for (const r of active) {
        const t = (now - r.t0) / 1000;
        const dt = Math.min(0.05, Math.max(0, (now - r.last) / 1000));
        r.last = now;
        // ease in for the first 0.35 s, then a steady sweep
        const ramp = Math.min(1, t / 0.35);
        r.y = Math.min(r.height, r.y + SPEED * ramp * ramp * dt);
        if (r.scan) {
          r.section.style.clipPath = `inset(-40px -50vw ${Math.max(0, r.height - r.y)}px -50vw)`;
          if (r.overlay) r.overlay.style.transform = `translateY(${r.y}px)`;
          if (r.tag) r.tag.textContent = `${r.code} ${String(Math.round((r.y / r.height) * 100)).padStart(3, "0")}`;
        }
        let headsBusy = false;
        for (const h of r.heads) {
          if (!h.started && (r.y >= h.top || !r.scan)) {
            h.started = true;
            h.cells.forEach((c, i) => (c.at = now + i * 24));
          }
          if (!h.started) {
            headsBusy = true;
            continue;
          }
          let left = 0;
          for (const c of h.cells) {
            if (c.done) continue;
            left++;
            if (now < c.at) continue;
            const step = Math.floor((now - c.at) / 60);
            const last = Number(c.el.dataset.step ?? -1);
            if (step === last) continue;
            c.el.dataset.step = String(step);
            const settle = step >= c.flips;
            c.el.textContent = settle ? c.ch : rand();
            c.el.style.opacity = settle ? "" : "0.55";
            c.el.animate([{ transform: "rotateX(-85deg)", opacity: 0.2 }, { transform: "none" }], {
              duration: settle ? 200 : 90,
              easing: "cubic-bezier(.2,.7,.3,1)",
            });
            if (settle) c.done = true;
          }
          if (left > 0) headsBusy = true;
          else if (h.cells.length) {
            h.cells = [];
            window.setTimeout(h.restore, 220); // let the last flip land
          }
        }
        if (r.y >= r.height && !headsBusy) finish(r);
      }
      if (active.size) raf = requestAnimationFrame(frame);
    };

    const start = (r: Run) => {
      if (r.running || r.finished) return;
      r.running = true;
      r.t0 = performance.now();
      r.last = r.t0;
      r.height = r.scan ? r.section.offsetHeight : 1;
      r.y = r.scan ? PARK : 1;
      const top = r.section.getBoundingClientRect().top;
      // headings keep their real text until now (crawlers and screen readers never see the scramble)
      for (const h of r.heads) {
        h.top = h.el.getBoundingClientRect().top - top;
        const prepared = prepareHeading(h.el);
        h.cells = prepared.cells;
        h.restore = prepared.restore;
      }
      if (r.tag) r.tag.textContent = `${r.code} 000`;
      active.add(r);
      if (!raf) raf = requestAnimationFrame(frame);
    };

    for (const [id, code, scan] of SECTIONS) {
      const section = document.getElementById(id);
      if (!section) continue;
      // already on screen (reload part-way down, anchor link): leave it as it is
      if (section.getBoundingClientRect().top < window.innerHeight * 0.9) continue;
      const r: Run = { section, code, scan, heads: [], y: 0, t0: 0, last: 0, height: 1, running: false, finished: false, restorePos: null };
      for (const el of section.querySelectorAll<HTMLElement>("h2")) r.heads.push({ el, top: 0, started: false, cells: [], restore: () => {} });
      if (scan) {
        if (getComputedStyle(section).position === "static") {
          r.restorePos = section.style.position;
          section.style.position = "relative";
        }
        section.style.clipPath = `inset(-40px -50vw calc(100% - ${PARK}px) -50vw)`;
        const overlay = document.createElement("div");
        overlay.className = "sc";
        overlay.setAttribute("aria-hidden", "true");
        overlay.innerHTML = '<span class="sc-wash"></span><span class="sc-line"></span><span class="sc-tag"></span>';
        r.tag = overlay.querySelector<HTMLSpanElement>(".sc-tag") ?? undefined;
        if (r.tag) r.tag.textContent = `${code} · hold`;
        // parked just inside the section's top padding, the gate line shows above the empty section
        overlay.style.transform = `translateY(${PARK}px)`;
        section.append(overlay);
        r.overlay = overlay;
      }
      runs.push(r);
    }

    const byEl = new Map(runs.map((r) => [r.section, r]));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const r = byEl.get(e.target as HTMLElement);
          if (r && e.isIntersecting) {
            start(r);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -38% 0px" },
    );
    runs.forEach((r) => io.observe(r.section));

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      for (const r of runs) {
        if (!r.finished) finish(r);
        r.overlay?.remove();
        for (const h of r.heads) h.restore(); // safe twice: it only moves nodes that are still out
      }
    };
  }, []);

  return null;
}

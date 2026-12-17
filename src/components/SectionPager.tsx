"use client";

import { useEffect, useRef, useState } from "react";
import { onLoaderDone } from "@/lib/preloader";

/**
 * Section-by-section paging on the home page (owner, 2026-12-16: "one flick, one section", tablet and desktop).
 * One wheel flick, swipe, arrow key, Page key or space moves the page to the next stop with an eased glide, and
 * the page never rests between stops. Stops are each home section's top and the footer (the page end). A section
 * taller than the screen gets extra stops so nothing is skipped: the pinned route flight stops at each of its
 * waypoints (`data-page-steps` on its track), anything else every screen until its bottom.
 *
 * Arms once the preloader lifts. Phones, reduced motion and no-JS keep normal scrolling. Links, the scrollbar and
 * Home/End still work natively. A slow, gentle scroll still counts once it adds up to a small push; if someone keeps
 * scrolling gently and nothing moves, a short hint asks for a firmer flick (owner, 2026-12-16). A move announces
 * where it is going (`fd:page`, detail = target section) so entrances and arrivals start as the glide begins.
 */
export const PAGE_EVENT = "fd:page";
const DURATION = 950;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // ease in-out cubic

type Stop = { y: number; section: HTMLElement };

function stops(): Stop[] {
  const vh = window.innerHeight;
  const max = document.documentElement.scrollHeight - vh;
  const out: Stop[] = [];
  const els = [...document.querySelectorAll<HTMLElement>("main > section[id], #contact")];
  for (const el of els) {
    const top = el.getBoundingClientRect().top + window.scrollY;
    out.push({ y: top, section: el });
    const track = el.querySelector<HTMLElement>("[data-page-steps]");
    if (track && track.offsetHeight > vh * 1.2) {
      const n = Number(track.dataset.pageSteps) || 2;
      const t0 = track.getBoundingClientRect().top + window.scrollY;
      const range = track.offsetHeight - vh;
      for (let i = 0; i < n; i++) out.push({ y: t0 + (range * i) / (n - 1), section: el });
    } else if (el.offsetHeight > vh * 1.15) {
      const end = top + el.offsetHeight - vh;
      for (let y = top + vh * 0.9; y < end - 40; y += vh * 0.9) out.push({ y, section: el });
      out.push({ y: end, section: el });
    }
  }
  return out
    .map((s) => ({ ...s, y: Math.round(Math.min(Math.max(s.y, 0), max)) }))
    .sort((a, b) => a.y - b.y)
    .filter((s, i, a) => i === 0 || s.y - a[i - 1].y > 24);
}

const PUSH = 26; // px of wheel travel in one gesture that counts as a flick, however slowly it was made

export default function SectionPager() {
  const [hint, setHint] = useState(false);
  const hintAt = useRef(-1e9);
  useEffect(() => {
    let hintTimer: ReturnType<typeof setTimeout> | undefined;
    const showHint = () => {
      const now = performance.now();
      if (now - hintAt.current < 9000) return; // not nagging
      hintAt.current = now;
      setHint(true);
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => setHint(false), 2600);
    };
    const mq = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    const html = document.documentElement;
    let raf = 0;
    let moving = false;
    let lastWheel = 0;
    let lastDelta = 0;
    let burst = 0; // wheel travel in the current gesture
    let fired = false; // this gesture already moved the page
    let idleSince = 0; // when the last glide ended
    let ignored = 0; // wheel travel that moved nothing since the last glide
    let burstEnd: ReturnType<typeof setTimeout> | undefined;
    let armed = false;

    const go = (dir: 1 | -1) => {
      const list = stops();
      const y = window.scrollY;
      const target = dir > 0 ? list.find((s) => s.y > y + 4) : [...list].reverse().find((s) => s.y < y - 4);
      if (!target) return;
      window.dispatchEvent(new CustomEvent(PAGE_EVENT, { detail: target.section }));
      const from = y;
      const dist = target.y - from;
      const dur = Math.min(DURATION, 520 + Math.abs(dist) * 0.45);
      const t0 = performance.now();
      moving = true;
      html.style.scrollBehavior = "auto"; // the glide is ours; the global smooth scroll would fight every frame
      cancelAnimationFrame(raf);
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        window.scrollTo(0, from + dist * ease(t));
        if (t < 1) raf = requestAnimationFrame(step);
        else {
          moving = false;
          idleSince = performance.now();
          ignored = 0;
          html.style.scrollBehavior = "";
        }
      };
      raf = requestAnimationFrame(step);
    };

    // let things that scroll on their own (a list, a dialog) keep the wheel
    const innerScroller = (el: EventTarget | null, dy: number) => {
      for (let n = el as HTMLElement | null; n && n !== document.body; n = n.parentElement) {
        const cs = getComputedStyle(n);
        if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) {
          if ((dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) || (dy < 0 && n.scrollTop > 0)) return true;
        }
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (!mq.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || innerScroller(e.target, e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      const gap = now - lastWheel;
      const d = Math.abs(e.deltaY);
      // a trackpad flick is a long burst of shrinking deltas: only a new burst (a pause, or a fresh push harder
      // than the tail of the last one) counts as a new flick, and never while a glide is still running
      const fresh = gap > 220 || d > lastDelta * 1.6 + 4;
      lastWheel = now;
      lastDelta = d;
      if (fresh) {
        burst = 0;
        fired = false;
      }
      burst += d;
      if (!moving && !fired && burst >= PUSH) {
        fired = true;
        go(e.deltaY > 0 ? 1 : -1);
        return;
      }
      // a gesture that ends without moving the page, or a slow drag still going well after the glide landed (not
      // the fading tail of a flick): the visitor is scrolling and nothing happens, so tell them how
      if (!moving && fired && d >= 2 && now - idleSince > 650) ignored += d;
      if (ignored > 60) {
        ignored = 0;
        showHint();
      }
      clearTimeout(burstEnd);
      burstEnd = setTimeout(() => {
        if (!fired && !moving && burst > 0) showHint();
      }, 260);
    };

    const onKey = (e: KeyboardEvent) => {
      if (!mq.matches || e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName))) return;
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
      const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      if (!down && !up) return;
      e.preventDefault();
      if (!moving) go(down ? 1 : -1);
    };

    let ty = 0;
    let tx = 0;
    const onTouchStart = (e: TouchEvent) => {
      ty = e.touches[0].clientY;
      tx = e.touches[0].clientX;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!mq.matches || e.touches.length > 1) return;
      const dy = ty - e.touches[0].clientY;
      if (Math.abs(dy) > Math.abs(tx - e.touches[0].clientX) && !innerScroller(e.target, dy)) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!mq.matches) return;
      const t = e.changedTouches[0];
      const dy = ty - t.clientY;
      if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(tx - t.clientX) && !moving && !innerScroller(e.target, dy)) go(dy > 0 ? 1 : -1);
    };

    const arm = () => {
      armed = true;
      window.addEventListener("wheel", onWheel, { passive: false });
      window.addEventListener("keydown", onKey);
      window.addEventListener("touchstart", onTouchStart, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: false });
      window.addEventListener("touchend", onTouchEnd, { passive: true });
    };
    const stopWaiting = onLoaderDone(arm);

    return () => {
      stopWaiting();
      clearTimeout(hintTimer);
      clearTimeout(burstEnd);
      cancelAnimationFrame(raf);
      html.style.scrollBehavior = "";
      if (!armed) return;
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);
  return (
    <div className={`pager-hint${hint ? " on" : ""}`} role="status" aria-live="polite">
      {hint && (
        <>
          <span className="pager-hint-mouse" aria-hidden="true">
            <span />
          </span>
          Scroll a little firmer to fly to the next section
        </>
      )}
    </div>
  );
}

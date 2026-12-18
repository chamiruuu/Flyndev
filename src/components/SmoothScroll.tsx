"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { onLoaderDone } from "@/lib/preloader";
import { setLenis } from "@/lib/smooth";

/**
 * Smooth scroll (owner pick, 2026-12-18, replacing one-flick section paging): the wheel and trackpad glide and
 * ease to a stop instead of jumping. Lenis drives the real window scroll, so sticky sections, scroll listeners
 * and IntersectionObservers work as before. Touch keeps the phone's own scroll; off with reduced motion.
 * Starts once the preloader lifts (it holds the page with `overflow: hidden` until then).
 */
export default function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let lenis: Lenis | null = null;
    let mo: MutationObserver | null = null;
    let idle = 0;
    const html = document.documentElement;
    // Start in a quiet moment after the loader has fully gone: starting Lenis restyles and measures the whole
    // page, and doing that as the paper lifts (the hero, globe and entrances all start then) froze a frame.
    // The loader holds the page still until then anyway (`html.pre` is overflow hidden).
    const start = () => {
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(make, { timeout: 600 })
        : window.setTimeout(make, 200);
    };
    const make = () => {
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.1,
        anchors: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
      });
      setLenis(lenis);
    };
    const stop = onLoaderDone(() => {
      if (!html.classList.contains("pre")) return start();
      mo = new MutationObserver(() => {
        if (html.classList.contains("pre")) return;
        mo?.disconnect();
        start();
      });
      mo.observe(html, { attributes: true, attributeFilter: ["class"] });
    });
    return () => {
      stop();
      mo?.disconnect();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
      setLenis(null);
      lenis?.destroy();
    };
  }, []);
  return null;
}

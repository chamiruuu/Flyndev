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
    const stop = onLoaderDone(() => {
      lenis = new Lenis({
        autoRaf: true,
        lerp: 0.1,
        anchors: true,
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
      });
      setLenis(lenis);
    });
    return () => {
      stop();
      setLenis(null);
      lenis?.destroy();
    };
  }, []);
  return null;
}

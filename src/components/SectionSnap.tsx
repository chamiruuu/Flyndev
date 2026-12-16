"use client";

import { useEffect } from "react";
import { onLoaderDone } from "@/lib/preloader";

/**
 * Soft section-by-section scrolling on the home page (owner, 2026-12-16: "soft snap", tablet and desktop only).
 * Scrolling stays free; when it stops near a section top the browser glides the page there (CSS
 * `scroll-snap-type: y proximity`, see `html.snap` in globals.css). Tall sections (route, hangar) still scroll
 * through their insides. Turned on only once the preloader lifts, so the loader's handoff to the hero is never
 * pulled around, and taken off again when leaving the home page. Phones and reduced motion keep plain scrolling
 * (the CSS only applies from 768px with motion allowed).
 */
export default function SectionSnap() {
  useEffect(() => {
    const html = document.documentElement;
    const stop = onLoaderDone(() => html.classList.add("snap"));
    return () => {
      stop();
      html.classList.remove("snap");
    };
  }, []);
  return null;
}

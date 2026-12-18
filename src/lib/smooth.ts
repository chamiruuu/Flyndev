import type Lenis from "lenis";

/**
 * The one smooth-scroll instance (`SmoothScroll.tsx`), or null when it is off (reduced motion, before the
 * loader lifts). Code that tweens the window itself calls `haltGlide()` first so the two never fight.
 */
let current: Lenis | null = null;

export function setLenis(l: Lenis | null) {
  current = l;
}

export function haltGlide() {
  current?.scrollTo(window.scrollY, { immediate: true, force: true });
}

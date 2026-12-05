/**
 * The preloader covers the page on the first visit of a session (`html.pre`). Hero animations wait for it:
 * `onLoaderDone` runs its callback once the paper starts to lift (event `fd:loaded`, `html.lift`), or right
 * away when there is no preloader (already seen this session, reduced motion).
 */
export const LOADED_EVENT = "fd:loaded";

export function preloading() {
  if (typeof document === "undefined") return false;
  const c = document.documentElement.classList;
  return c.contains("pre") && !c.contains("lift");
}

export function onLoaderDone(cb: () => void): () => void {
  if (!preloading()) {
    cb();
    return () => {};
  }
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    window.clearTimeout(bail);
    cb();
  };
  window.addEventListener(LOADED_EVENT, run, { once: true });
  const bail = window.setTimeout(run, 12000); // never leave the hero waiting if the loader fails
  return () => {
    window.removeEventListener(LOADED_EVENT, run);
    window.clearTimeout(bail);
  };
}

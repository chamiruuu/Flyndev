/**
 * A tiny requestAnimationFrame tween with cubic-bezier easing, for the few places that animated plain numbers
 * with Motion's `animate` (the footer). Same timing curves, none of the library weight on every page.
 */
export type Tween = Promise<void> & { stop: () => void };

/** Solves a CSS cubic-bezier(x1, y1, x2, y2) for y at progress x. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      const d = dx(t);
      if (Math.abs(e) < 1e-6 || Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0, hi = 1;
    if (Math.abs(sx(t) - x) > 1e-5) {
      t = x;
      for (let i = 0; i < 30; i++) {
        if (sx(t) < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
    }
    return sy(t);
  };
}

/** Animates from `from` to `to` over `duration` seconds; resolves when it finishes. */
export function tween(
  from: number,
  to: number,
  { duration, ease, onUpdate }: { duration: number; ease: readonly [number, number, number, number]; onUpdate: (v: number) => void },
): Tween {
  const curve = bezier(...ease);
  let raf = 0;
  const p = new Promise<void>((res) => {
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / (duration * 1000));
      onUpdate(from + (to - from) * curve(k));
      if (k < 1) raf = requestAnimationFrame(step);
      else res();
    };
    raf = requestAnimationFrame(step);
  }) as Tween;
  p.stop = () => cancelAnimationFrame(raf); // a stopped tween never resolves, so nothing chained after it runs
  return p;
}

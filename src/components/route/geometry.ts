/* Chart geometry, computed once at module scope (viewBox 1440 × 560). */

export const VB_W = 1440;
export const VB_H = 560;

export const P: [number, number][] = [
  [110, 430],
  [320, 330],
  [520, 400],
  [730, 250],
  [940, 320],
  [1150, 180],
  [1330, 120],
];

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Catmull-Rom → cubic Bézier through the points (tension 1/6). */
export function seg(pts: [number, number][]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r2(c1[0])} ${r2(c1[1])} ${r2(c2[0])} ${r2(c2[1])} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

export const ROUTE_D = seg(P);

/** 64-point organic closed ring (rounded to 1 decimal so server and browser render identical strings). */
function blob(cx: number, cy: number, rx: number, ry: number, sd: number) {
  let d = "";
  for (let i = 0; i <= 64; i++) {
    const a = (Math.PI * 2 * i) / 64;
    const r = 1 + 0.12 * Math.sin(3 * a + sd) + 0.07 * Math.sin(5 * a + 2 * sd) + 0.04 * Math.sin(9 * a + 3 * sd);
    d += `${i ? " L" : "M"}${(cx + rx * r * Math.cos(a)).toFixed(1)} ${(cy + ry * r * Math.sin(a)).toFixed(1)}`;
  }
  return d + " Z";
}

const ISLANDS: [number, number, number, number, number][] = [
  [380, 440, 320, 120, 1.1],
  [1080, 190, 300, 120, 2.4],
  [820, 540, 180, 70, 0.4],
  [80, 60, 160, 90, 3.3],
  [1380, 520, 200, 90, 4.2],
];

export const CONTOURS: { d: string; o: number }[] = ISLANDS.flatMap(([cx, cy, rx, ry, sd]) =>
  Array.from({ length: 6 }, (_, k) => ({
    d: blob(cx, cy + k * 4, rx * (1 - k * 0.15), ry * (1 - k * 0.15), sd + k * 0.35),
    o: k === 0 || k === 3 ? 0.13 : 0.07,
  })),
);

export const TICKS = Array.from({ length: 72 }, (_, i) => {
  const a = ((i * 5 - 90) * Math.PI) / 180;
  const len = i % 6 === 0 ? 10 : 4;
  const r1 = 64;
  const r0 = r1 - len;
  return {
    x1: (100 + r0 * Math.cos(a)).toFixed(2),
    y1: (88 + r0 * Math.sin(a)).toFixed(2),
    x2: (100 + r1 * Math.cos(a)).toFixed(2),
    y2: (88 + r1 * Math.sin(a)).toFixed(2),
  };
});

export const PLANE_D =
  "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z";

/** Path-length fraction of each waypoint along the full route. Needs the DOM (getTotalLength). */
export function measureFracs(pts: [number, number][] = P): number[] {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  document.body.appendChild(svg);
  const mk = (d: string) => {
    const p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
    return p.getTotalLength();
  };
  const full = mk(seg(pts)) || 1;
  const fracs = pts.map((_, i) => (i === 0 ? 0 : mk(seg(pts.slice(0, i + 1))) / full));
  svg.remove();
  return fracs;
}

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

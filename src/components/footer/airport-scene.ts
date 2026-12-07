/**
 * The footer airport (owner's idea, 2026-12-07): an isometric scene drawn once as SVG markup. Pure maths, so it
 * renders on the server and stays a still picture without JavaScript or with reduced motion. Things that move
 * sit in `<g data-a="…">` groups; Airport.tsx animates those groups with translate/opacity only.
 *
 * Projection (2:1 isometric): screen X = x − y, screen Y = (x + y) / 2 − z, origin (OX, OY).
 * The runway runs along −y (up and to the right on screen); the terminal and tower sit bottom right.
 */
import { WORDMARK_MARKUP } from "./airport-wordmark";

export const VIEW = { w: 1200, h: 400 };
const OX = 600;
const OY = 200;
const INK = "#141414";
const WHITE = "#ffffff";
const L1 = "#eef0f1";
const L2 = "#e1e4e6";
const L3 = "#cbd0d3";
const MUTED = "#8a9196";
const OR = "#f4511e";

type Pt = [number, number];
export const P = (x: number, y: number, z = 0): Pt => [OX + (x - y), OY + (x + y) / 2 - z];
/** a world-space move (dx, dy, dz) as a screen-space move */
export const V = (dx: number, dy: number, dz = 0): Pt => [dx - dy, (dx + dy) / 2 - dz];
const f = (n: number) => +n.toFixed(1);
const pts = (a: Pt[]) => a.map(([x, y]) => `${f(x)},${f(y)}`).join(" ");
const poly = (a: Pt[], fill: string, extra = "") =>
  `<polygon points="${pts(a)}" fill="${fill}" ${/stroke=/.test(extra) ? "" : `stroke="${INK}" `}stroke-width="1" stroke-linejoin="round" ${extra}/>`;
const line = (a: Pt, b: Pt, extra: string) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" ${extra}/>`;

function box(o: string[], x0: number, y0: number, z0: number, w: number, d: number, h: number, c: { top?: string; sx?: string; sy?: string } = {}) {
  const { top = WHITE, sx = L1, sy = L2 } = c;
  const x1 = x0 + w, y1 = y0 + d, z1 = z0 + h;
  o.push(poly([P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)], sx));
  o.push(poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], sy));
  o.push(poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], top));
}
/** lays flat art on a +y face: art x runs along world +x, art y runs down world z */
const faceY = (x0: number, y: number, zTop: number, s: number) => {
  const [ex, ey] = P(x0, y, zTop);
  return `matrix(${s} ${s / 2} 0 ${s} ${f(ex)} ${f(ey)})`;
};
const place = (shape: Pt[], cx: number, cy: number, z: number, deg: number): Pt[] => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return shape.map(([u, v]) => P(cx + u * c - v * s, cy + u * s + v * c, z));
};

/* ---------- plane: drawn flat from above (nose +x), so the projection tilts it onto the ground ---------- */
const FUS: Pt[] = [[36, 0], [33, -3], [26, -4.2], [-26, -4.2], [-36, -1.2], [-36, 1.2], [-26, 4.2], [26, 4.2], [33, 3]];
const WING: Pt[] = [[8, -4], [-6, -34], [-13, -34], [-6, -4], [-6, 4], [-13, 34], [-6, 34], [8, 4]];
const STAB: Pt[] = [[-26, -3], [-33, -13], [-37, -13], [-34, -3], [-34, 3], [-37, 13], [-33, 13], [-26, 3]];
const ENG = (s: number): Pt[] => [[2, s * 13], [10, s * 13], [10, s * 17], [2, s * 17]];
const COCKPIT: Pt[] = [[27, -2.4], [31, -1.6], [31, 1.6], [27, 2.4]];

/** a plane and (when airborne, or when `shadow`) its ground shadow, each in its own group */
function plane(id: string, cx: number, cy: number, z: number, deg: number, opt: { scale?: number; shadow?: boolean; cls?: string } = {}) {
  const k = opt.scale ?? 1;
  const S = (sh: Pt[]) => sh.map(([u, v]) => [u * k, v * k] as Pt);
  const sh: string[] = [];
  const body: string[] = [];
  if (opt.shadow ?? z > 0)
    for (const s of [FUS, WING, STAB]) sh.push(`<polygon points="${pts(place(S(s), cx + z * 0.4, cy + z * 0.4, 0, deg))}" fill="${INK}" opacity="0.08"/>`);
  body.push(poly(place(S(WING), cx, cy, z, deg), WHITE));
  body.push(poly(place(S(STAB), cx, cy, z, deg), WHITE));
  for (const s of [-1, 1]) body.push(poly(place(S(ENG(s)), cx, cy, z - 2, deg), L2));
  body.push(poly(place(S(FUS), cx, cy, z, deg), WHITE));
  body.push(`<polygon points="${pts(place(S(COCKPIT), cx, cy, z + 0.6, deg))}" fill="${INK}"/>`);
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  const at = (u: number, h: number) => P(cx + u * k * c, cy + u * k * s, z + h * k);
  body.push(poly([at(-24, 2), at(-35, 15), at(-38, 15), at(-35, 2)], OR));
  const cls = opt.cls ? ` class="${opt.cls}"` : "";
  return (sh.length ? `<g data-a="${id}-sh">${sh.join("")}</g>` : "") + `<g data-a="${id}"${cls}><g data-b>${body.join("")}</g></g>`;
}

function person(x: number, y: number, color = INK, lean = 0) {
  const [sx, sy] = P(x, y);
  return (
    `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="2.6" ry="1.2" fill="${INK}" opacity="0.12"/>` +
    `<g data-step><rect x="${f(sx - 1.7)}" y="${f(sy - 8)}" width="3.4" height="7.6" rx="1.7" fill="${color}" transform="rotate(${lean} ${f(sx)} ${f(sy)})"/>` +
    `<circle cx="${f(sx + lean * 0.06)}" cy="${f(sy - 10.2)}" r="1.9" fill="${color}"/></g>`
  );
}

const RX0 = -135;
const RX1 = -65;
const MARK =
  "M115.86,553.73c-8.72.02-15.35,3.65-21.84,8.12-4.6,3.17-8.41,7.6-14.58,9.54l15.21-27.88c4.1-7.8,11.85-13.65,21.08-13.67l76.33-.14c-6.79,13.09-17.62,23.9-31.14,23.93L115.86,553.73Z";

/** where the radio bubble points (the tower cab), in screen units */
export const TOWER_TIP = P(412, -133, 205);

function build() {
  const o: string[] = [];
  // ---------- ground ----------
  o.push(poly([P(RX0, 900), P(RX1, 900), P(RX1, -900), P(RX0, -900)], L2, 'stroke="none"'));
  o.push(line(P(RX0, 900), P(RX0, -900), `stroke="${L3}"`));
  o.push(line(P(RX1, 900), P(RX1, -900), `stroke="${L3}"`));
  o.push(line(P(-100, 900), P(-100, -900), `stroke="${WHITE}" stroke-width="2.4" stroke-dasharray="16 12"`));
  for (let i = 0; i < 6; i++) o.push(poly([P(RX0 + 6 + i * 10.5, 330), P(RX0 + 12 + i * 10.5, 330), P(RX0 + 12 + i * 10.5, 300), P(RX0 + 6 + i * 10.5, 300)], WHITE, 'stroke="none"'));
  // edge lights: the orange ones chase towards the runway's far end
  let n = 0;
  for (let t = 500; t > -700; t -= 60) {
    for (const x of [RX0 - 4, RX1 + 4]) {
      const [sx, sy] = P(x, t);
      const lit = t % 120 === 20;
      o.push(`<circle cx="${f(sx)}" cy="${f(sy)}" r="1.6" fill="${lit ? OR : MUTED}"${lit ? ` data-light="${n}"` : ""}/>`);
    }
    if (t % 120 === 20) n++;
  }
  // taxiway and apron
  o.push(poly([P(RX1, -40), P(60, -40), P(60, -10), P(RX1, -10)], L2, 'stroke="none"'));
  o.push(line(P(RX1, -25), P(60, -25), `stroke="${OR}" stroke-width="1.4" stroke-dasharray="6 6"`));
  o.push(poly([P(60, -230), P(360, -230), P(360, 200), P(60, 200)], L1, `stroke="${L3}"`));
  for (const y of [-110, 10, 130]) o.push(line(P(70, y), P(170, y), `stroke="${OR}" stroke-width="1.2" stroke-dasharray="5 5"`));

  // ---------- behind the runway: hangar, windsock, birds ----------
  box(o, -330, -30, 0, 80, 110, 36, { top: L1 });
  o.push(poly([P(-322, 80, 30), P(-258, 80, 30), P(-258, 80, 0), P(-322, 80, 0)], L3));
  for (let i = 1; i < 6; i++) o.push(line(P(-322 + i * 10.7, 80, 30), P(-322 + i * 10.7, 80, 0), `stroke="${INK}" stroke-opacity="0.25"`));
  o.push(line(P(-175, -70, 0), P(-175, -70, 40), `stroke="${INK}"`));
  o.push(`<g data-a="sock">${poly([P(-175, -70, 40), P(-175, -40, 37), P(-175, -40, 33), P(-175, -70, 34)], OR)}</g>`);
  o.push(
    `<g data-a="birds">${[[420, 40], [436, 32], [428, 52]]
      .map(([x, y]) => `<path data-wing d="M${x - 5} ${y - 2} q5 4 5 2 q0 2 5 -2" fill="none" stroke="${INK}" stroke-width="1.1"/>`)
      .join("")}</g>`,
  );

  // ---------- runway traffic ----------
  o.push(plane("dep", -100, -150, 44, -90)); // departing, climbing out
  o.push(plane("arr", -100, 430, 46, -90)); // arriving
  o.push(plane("taxi", -10, -25, 0, 0, { shadow: false, cls: "cursor-target" })); // taxiing in

  // ---------- terminal ----------
  box(o, 200, -190, 0, 110, 200, 44);
  o.push(poly([P(206, 10, 30), P(304, 10, 30), P(304, 10, 20), P(206, 10, 20)], INK, 'opacity="0.85"'));
  o.push(poly([P(310, -184, 30), P(310, 4, 30), P(310, 4, 20), P(310, -184, 20)], INK, 'opacity="0.85"'));
  for (let x = 214; x < 304; x += 8) o.push(line(P(x, 10, 30), P(x, 10, 20), `stroke="${WHITE}" stroke-opacity="0.5"`));
  for (let y = -176; y < 4; y += 8) o.push(line(P(310, y, 30), P(310, y, 20), `stroke="${WHITE}" stroke-opacity="0.5"`));
  // lit windows that flick on and off
  [[230, 10], [262, 10], [286, 10]].forEach(([x, y], i) =>
    o.push(`<polygon data-win="${i}" points="${pts([P(x, y, 29), P(x + 6, y, 29), P(x + 6, y, 21), P(x, y, 21)])}" fill="${OR}" opacity="0"/>`),
  );
  // roof sign with the wordmark, rooftop kit
  box(o, 215, -10, 44, 80, 4, 20, { sy: WHITE });
  o.push(`<defs><g id="fd-wm">${WORDMARK_MARKUP}</g></defs>`);
  o.push(`<g transform="${faceY(219, -6, 61, 0.072)}"><use href="#fd-wm" transform="translate(-32 -492)"/></g>`);
  box(o, 250, -120, 44, 18, 18, 8, { top: L1 });
  box(o, 220, -80, 44, 12, 12, 6, { top: L1 });

  // jet bridges and the planes on the gates
  box(o, 218, 10, 2, 14, 30, 10, { top: L1 });
  box(o, 278, 10, 2, 14, 30, 10, { top: L1 });
  o.push(plane("g1", 225, 62, 0, -90, { scale: 0.8, shadow: false, cls: "cursor-target" }));
  o.push(plane("g2", 285, 62, 0, -90, { scale: 0.8, shadow: false, cls: "cursor-target" }));

  // ---------- apron traffic ----------
  const truck: string[] = [];
  box(truck, 96, 118, 0, 26, 12, 10);
  box(truck, 122, 118, 0, 10, 12, 13, { top: L1 });
  o.push(`<g data-a="truck">${truck.join("")}</g>`);
  const carts: string[] = [];
  for (let i = 0; i < 3; i++) box(carts, 150 + i * 15, 172, 0, 11, 10, 7, { top: L2 });
  box(carts, 195, 172, 0, 12, 10, 9, { top: WHITE });
  o.push(`<g data-a="carts">${carts.join("")}</g>`);
  const bus: string[] = [];
  box(bus, 80, -200, 0, 14, 44, 12, { top: WHITE });
  bus.push(poly([P(94, -194, 10), P(94, -160, 10), P(94, -160, 6), P(94, -194, 6)], INK, 'opacity="0.8"'));
  o.push(`<g data-a="bus">${bus.join("")}</g>`);

  // ---------- tower, bottom-right corner, Flyndev mark on the cab ----------
  box(o, 395, -150, 0, 34, 34, 28, { top: L1 });
  box(o, 404, -141, 28, 16, 16, 120, { top: L1 });
  box(o, 394, -151, 148, 36, 36, 6);
  box(o, 396, -149, 154, 32, 32, 24, { sx: "#2b2f33", sy: "#2b2f33" });
  box(o, 392, -153, 178, 40, 40, 5);
  o.push(`<g transform="${faceY(399, -117, 174, 0.23)}"><path d="${MARK}" fill="${OR}" transform="translate(-79 -529)"/></g>`);
  {
    const [a, b] = P(412, -133, 183);
    o.push(`<line x1="${f(a)}" y1="${f(b)}" x2="${f(a)}" y2="${f(b - 20)}" stroke="${INK}"/><circle data-a="lamp" cx="${f(a)}" cy="${f(b - 22)}" r="3" fill="${OR}"/>`);
  }
  {
    const [a, b] = P(400, -122, 28);
    o.push(`<line x1="${f(a)}" y1="${f(b)}" x2="${f(a)}" y2="${f(b - 8)}" stroke="${INK}"/><ellipse data-a="radar" cx="${f(a)}" cy="${f(b - 8)}" rx="9" ry="3.5" fill="${WHITE}" stroke="${INK}"/>`);
  }
  // the tower is the radio: hover or tap it
  {
    const [a, b] = P(412, -133, 120);
    o.push(`<rect data-tower class="cursor-target" data-cursor-label="Radio" x="${f(a - 26)}" y="${f(b - 90)}" width="52" height="150" fill="transparent"/>`);
  }

  // ---------- people ----------
  o.push(`<g data-a="queue">${[[176, -12], [164, -20], [154, -14], [144, -24], [134, -18]].map(([x, y]) => person(x, y)).join("")}</g>`);
  o.push(`<g data-a="crew">${[[300, 40], [316, 50]].map(([x, y]) => person(x, y)).join("")}</g>`);
  o.push(`<g data-a="late">${person(108, 82, OR, 18)}</g>`);

  // ---------- radio bubble (hidden until the tower talks) ----------
  const [tx, ty] = TOWER_TIP;
  o.push(
    `<g data-a="radio" opacity="0"><rect data-radio-box x="${f(tx - 250)}" y="${f(ty - 14)}" width="236" height="26" rx="6" fill="${INK}"/>` +
      `<path d="M${f(tx - 16)} ${f(ty - 4)} l10 5 -10 5z" fill="${INK}"/>` +
      `<text data-radio-text x="${f(tx - 26)}" y="${f(ty + 3.5)}" text-anchor="end" fill="${WHITE}" font-size="10.5" font-family="var(--font-geist-mono), ui-monospace, monospace" letter-spacing="0.04em"></text></g>`,
  );
  return o.join("");
}

export const SCENE = build();

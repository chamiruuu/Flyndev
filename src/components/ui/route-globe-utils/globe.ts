import { LAND_MASK } from "./land-mask";

/** Unit vector: x right, y up, z towards the viewer when yaw = tilt = 0. */
export type Vec3 = [number, number, number];

const RAD = Math.PI / 180;

/** Longitude/latitude in degrees to a point on the unit sphere. */
export function toVec(lon: number, lat: number): Vec3 {
  const la = lat * RAD;
  const lo = lon * RAD;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
}

/** Turn the globe: yaw brings longitude `yaw` (radians) to the front, tilt leans the north pole towards the viewer. */
export function rotate(v: Vec3, yaw: number, tilt: number): Vec3 {
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const x = v[0] * cy - v[2] * sy;
  const z1 = v[0] * sy + v[2] * cy;
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  return [x, v[1] * ct - z1 * st, v[1] * st + z1 * ct];
}

/** Great-circle interpolation between two unit vectors. */
export function slerp(a: Vec3, b: Vec3, u: number): Vec3 {
  const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const w = Math.acos(d);
  if (w < 1e-6) return [a[0], a[1], a[2]];
  const s = Math.sin(w);
  const ka = Math.sin((1 - u) * w) / s;
  const kb = Math.sin(u * w) / s;
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
}

let maskBytes: Uint8Array | null = null;
function isLand(lon: number, lat: number) {
  if (!maskBytes) {
    const bin = atob(LAND_MASK);
    maskBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) maskBytes[i] = bin.charCodeAt(i);
  }
  const row = Math.min(179, Math.max(0, Math.floor(90 - lat)));
  const col = (((Math.floor(lon + 180) % 360) + 360) % 360) | 0;
  const i = row * 360 + col;
  return (maskBytes[i >> 3] >> (i & 7)) & 1;
}

/**
 * Evenly spread `samples` points over the sphere (Fibonacci lattice) and keep the ones on land.
 * Returned flat as x, y, z triples.
 */
export function landDots(samples: number): Float32Array {
  const out: number[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < samples; i++) {
    const y = 1 - ((i + 0.5) / samples) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const x = Math.cos(th) * r;
    const z = Math.sin(th) * r;
    const lat = Math.asin(y) / RAD;
    const lon = Math.atan2(x, z) / RAD;
    if (isLand(lon, lat)) out.push(x, y, z);
  }
  return new Float32Array(out);
}

type View = { cx: number; cy: number; r: number; yaw: number; tilt: number };

/**
 * Draw the globe body: a soft glow, the disc edge, and every land dot on the near side. Dots fade and
 * shrink towards the rim, batched into a few alpha bands so each frame is a handful of fills.
 */
export function drawGlobe(
  ctx: CanvasRenderingContext2D,
  dots: Float32Array,
  view: View,
  land: string,
  dotSize: number,
  glow: string,
) {
  const { cx, cy, r, yaw, tilt } = view;

  const g = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.22);
  g.addColorStop(0, glow);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = 1;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = land;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  const cyw = Math.cos(yaw);
  const syw = Math.sin(yaw);
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const BANDS = 5;
  const paths: Path2D[] = Array.from({ length: BANDS }, () => new Path2D());
  for (let i = 0; i < dots.length; i += 3) {
    const x0 = dots[i];
    const y0 = dots[i + 1];
    const z0 = dots[i + 2];
    const x = x0 * cyw - z0 * syw;
    const z1 = x0 * syw + z0 * cyw;
    const y = y0 * ct - z1 * st;
    const z = y0 * st + z1 * ct;
    if (z <= 0.02) continue;
    const band = Math.min(BANDS - 1, Math.floor(z * BANDS));
    const s = dotSize * (0.55 + 0.45 * z);
    const px = cx + x * r;
    const py = cy - y * r;
    paths[band].moveTo(px + s, py);
    paths[band].arc(px, py, s, 0, Math.PI * 2);
  }
  ctx.fillStyle = land;
  for (let b = 0; b < BANDS; b++) {
    ctx.globalAlpha = 0.22 + (b / (BANDS - 1)) * 0.73;
    ctx.fill(paths[b]);
  }
  ctx.globalAlpha = 1;
}

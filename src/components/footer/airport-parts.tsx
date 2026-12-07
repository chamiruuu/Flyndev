/**
 * Side-on drawings for the footer airport (owner, 2026-12-07: "flat, side-on, behind most of the footer").
 * Thin ink lines, white and cool-grey fills, orange as the only colour. Every part is drawn around (0, 0)
 * so the animation code can move it by its centre.
 */
import { WORDMARK_MARKUP } from "./airport-wordmark";

export const INK = "#141414";
export const WHITE = "#ffffff";
export const L1 = "#eef0f1";
export const L2 = "#e1e4e6";
export const L3 = "#cbd0d3";
export const OR = "#f4511e";
export const GLASS = "#2b2f33";
const line = { stroke: INK, strokeWidth: 1.2, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, vectorEffect: "non-scaling-stroke" as const };

export const MARK_D =
  "M115.86,553.73c-8.72.02-15.35,3.65-21.84,8.12-4.6,3.17-8.41,7.6-14.58,9.54l15.21-27.88c4.1-7.8,11.85-13.65,21.08-13.67l76.33-.14c-6.79,13.09-17.62,23.9-31.14,23.93L115.86,553.73Z";

/** an airliner seen from the side, nose to the right, about 210 wide at k = 1; wheels bottom at y = 23.5k */
export function Plane({ k = 1, gear = true, flip = false }: { k?: number; gear?: boolean; flip?: boolean }) {
  return (
    <g transform={`scale(${flip ? -k : k} ${k})`}>
      <path d="M-86,0 L-112,6 L-100,8 L-72,4 Z" fill={L1} {...line} />
      <path d="M-92,-6 L-108,-42 L-94,-42 L-62,-8 Z" fill={OR} {...line} />
      <path d="M-96,-6 C-60,-10 60,-10 84,-9 C100,-8 106,-1 104,3 C100,9 86,10 70,10 L-70,10 C-86,10 -96,4 -100,0 Z" fill={WHITE} {...line} />
      <path d="M-98,3 L100,3" stroke={OR} strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={-64 + i * 9} cy={-2} r={1.4} fill={INK} opacity={0.6} />
      ))}
      <path d="M86,-6 L96,-4 L99,0 L88,0 Z" fill={INK} />
      {gear && (
        <g>
          <path d="M-10,10 L-10,19 M70,10 L70,19" {...line} />
          <circle cx={-10} cy={20} r={3.5} fill={INK} />
          <circle cx={70} cy={20} r={3.5} fill={INK} />
        </g>
      )}
      <path d="M-16,4 L-48,22 L-34,22 L20,5 Z" fill={WHITE} {...line} />
      <ellipse cx={-10} cy={15} rx={14} ry={5} fill={L2} {...line} />
    </g>
  );
}

/** a small propeller plane facing left, towing a banner */
export function BannerPlane() {
  return (
    <g>
      <path d="M40,0 L120,-4 L330,-14 L330,22 L120,12 L40,4" fill="none" stroke={INK} strokeWidth={0.8} vectorEffect="non-scaling-stroke" />
      <path d="M120,-12 L330,-14 L326,4 L330,22 L120,16 L124,2 Z" fill={WHITE} {...line} />
      <text x={225} y={6} textAnchor="middle" fontSize={11} fontFamily="var(--font-geist-mono), ui-monospace, monospace" letterSpacing="0.12em" fill={INK}>
        FLYNDEV · CLEARED FOR TAKEOFF
      </text>
      <g transform="translate(-6 0)">
        <path d="M-30,-2 C-20,-8 20,-8 36,-4 L44,-14 L50,-14 L46,0 C30,6 -20,6 -30,-2 Z" fill={WHITE} {...line} />
        <path d="M-6,0 L14,12 L20,12 L10,0 Z" fill={L1} {...line} />
        <path d="M-24,-4 L-16,-4" stroke={INK} strokeWidth={2} />
        <g data-prop>
          <path d="M-34,-12 L-34,8" stroke={INK} strokeWidth={1.6} />
        </g>
        <path d="M42,-12 L48,-12 L46,-4 Z" fill={OR} />
      </g>
    </g>
  );
}

/** a small stunt plane, nose right */
export function StuntPlane() {
  return (
    <g>
      <path d="M-26,-1 C-16,-7 18,-7 28,-2 C30,2 22,5 10,5 L-20,5 C-26,4 -28,1 -26,-1 Z" fill={OR} {...line} />
      <path d="M-24,-2 L-32,-12 L-26,-12 L-16,-3 Z" fill={WHITE} {...line} />
      <path d="M-4,-6 L10,-6 M-4,5 L10,5" {...line} />
      <path d="M-6,-7 L12,-7 L12,-9 L-6,-9 Z M-6,7 L12,7 L12,9 L-6,9 Z" fill={WHITE} {...line} />
      <path d="M6,-5 L13,-3 L13,0 L6,0 Z" fill={INK} />
      <path d="M30,-6 L30,6" stroke={INK} strokeWidth={1.4} />
    </g>
  );
}

/** a jet high up with a dashed contrail behind it */
export function Jet() {
  return (
    <g>
      <path d="M-240,0 L-34,0" stroke={OR} strokeOpacity={0.5} strokeWidth={1.2} strokeDasharray="2 7" strokeLinecap="round" />
      <g transform="scale(0.32)">
        <Plane gear={false} />
      </g>
    </g>
  );
}

export function Balloon() {
  return (
    <g>
      <path d="M0,-58 C30,-58 40,-30 30,-10 C22,6 10,14 6,22 L-6,22 C-10,14 -22,6 -30,-10 C-40,-30 -30,-58 0,-58 Z" fill={WHITE} {...line} />
      <path d="M0,-58 C14,-40 14,0 4,22 M0,-58 C-14,-40 -14,0 -4,22" fill="none" {...line} />
      <path d="M-30,-10 C-20,-4 20,-4 30,-10 L26,-2 C18,2 -18,2 -26,-2 Z" fill={OR} {...line} />
      <path d="M-6,22 L-8,34 M6,22 L8,34" {...line} />
      <rect x={-9} y={34} width={18} height={12} rx={2} fill={L1} {...line} />
      <circle cx={0} cy={30} r={2.2} fill={INK} />
    </g>
  );
}

export function Cloud({ w = 120 }: { w?: number }) {
  const k = w / 120;
  return (
    <path
      transform={`scale(${k})`}
      d="M-56,14 C-70,14 -70,-6 -54,-6 C-52,-22 -30,-26 -20,-14 C-12,-30 18,-30 24,-10 C40,-16 56,-4 48,10 C62,12 60,14 50,14 Z"
      fill={WHITE}
      {...line}
      stroke={L3}
    />
  );
}

export function Birds() {
  return (
    <g>
      {[
        [0, 0],
        [18, -8],
        [16, 10],
        [34, -14],
        [32, 18],
      ].map(([x, y], i) => (
        <path key={i} data-wing d={`M${x - 7},${y - 2} q7 5 7 2 q0 3 7 -2`} fill="none" stroke={INK} strokeWidth={1.2} strokeLinecap="round" />
      ))}
    </g>
  );
}

export function PaperPlane() {
  return (
    <g>
      <path d="M-18,-6 L20,0 L-18,8 L-10,0 Z" fill={OR} {...line} />
      <path d="M-10,0 L20,0 L-6,4 Z" fill={WHITE} {...line} />
    </g>
  );
}

export function Ufo() {
  return (
    <g>
      <path data-beam d="M-14,10 L14,10 L46,150 L-46,150 Z" fill={OR} opacity={0} />
      <ellipse cx={0} cy={4} rx={36} ry={8} fill={L1} {...line} />
      <path d="M-16,-2 C-14,-18 14,-18 16,-2 Z" fill={WHITE} {...line} />
      {[-22, -8, 8, 22].map((x) => (
        <circle key={x} cx={x} cy={5} r={2} fill={OR} />
      ))}
    </g>
  );
}

/** a person seen from the side; feet at y = 0 */
export function Person({ color = INK, bag = false }: { color?: string; bag?: boolean }) {
  return (
    <g>
      <g data-step>
        <rect x={-2.6} y={-15} width={5.2} height={11} rx={2.6} fill={color} />
        <circle cx={0} cy={-18.2} r={2.9} fill={color} />
        <path d="M-1.5,-4 L-3,0 M1.5,-4 L3,0" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      </g>
      {bag && <rect x={4} y={-9} width={8} height={7} rx={1.5} fill={WHITE} {...line} />}
    </g>
  );
}

/** baggage tug, three carts, one jumpy suitcase and a dog that will not stop chasing it; ground at y = 0 */
export function Carts() {
  return (
    <g>
      <rect x={-8} y={-16} width={26} height={12} rx={2} fill={WHITE} {...line} />
      <rect x={6} y={-24} width={10} height={9} fill={GLASS} {...line} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${-38 - i * 30} 0)`}>
          <rect x={-12} y={-10} width={24} height={6} fill={L2} {...line} />
          <rect x={-9} y={-20} width={8} height={10} rx={1.5} fill={i === 1 ? OR : WHITE} {...line} />
          <rect x={0} y={-17} width={9} height={7} rx={1.5} fill={WHITE} {...line} />
          <circle cx={-7} cy={-2} r={2.4} fill={INK} />
          <circle cx={7} cy={-2} r={2.4} fill={INK} />
        </g>
      ))}
      <circle cx={-2} cy={-2} r={2.6} fill={INK} />
      <circle cx={12} cy={-2} r={2.6} fill={INK} />
      <g data-bag transform="translate(-98 -20)">
        <rect x={-5} y={-6} width={10} height={8} rx={1.5} fill={WHITE} {...line} />
      </g>
      <g data-dog transform="translate(-150 0)">
        <path d="M-9,-6 C-9,-10 6,-10 7,-6 L11,-10 L13,-6 C13,-3 10,-3 8,-3 L-9,-3 Z" fill={INK} />
        <path d="M-8,-3 L-9,0 M6,-3 L7,0 M-9,-7 L-13,-11" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
      </g>
    </g>
  );
}

export function FuelTruck() {
  return (
    <g>
      <rect x={-46} y={-26} width={66} height={20} rx={10} fill={WHITE} {...line} />
      <path d="M-40,-16 L14,-16" stroke={OR} strokeWidth={1.6} />
      <path d="M20,-6 L20,-24 L34,-24 L42,-14 L42,-6 Z" fill={WHITE} {...line} />
      <path d="M24,-22 L33,-22 L39,-14 L24,-14 Z" fill={GLASS} />
      <circle data-flash cx={30} cy={-27} r={2.2} fill={OR} />
      {[-34, 0, 32].map((x) => (
        <circle key={x} cx={x} cy={-4} r={4} fill={INK} />
      ))}
    </g>
  );
}

/* ---------- the fixed ground: drawn in px, anchored to the strip's left and right edges ---------- */

/** hangar, windsock: anchored bottom-left; ground at y = −GROUND */
export function LeftField({ ground }: { ground: number }) {
  const g = -ground;
  return (
    <g>
      <path d={`M24,${g} L24,${g - 84} Q140,${g - 150} 256,${g - 84} L256,${g} Z`} fill={L1} {...line} />
      <rect x={58} y={g - 74} width={164} height={74} fill={L2} {...line} />
      {[1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${58 + i * 27.3},${g - 74} L${58 + i * 27.3},${g}`} stroke={INK} strokeOpacity={0.25} />
      ))}
      <path d={`M150,${g} L200,${g - 38} L212,${g - 38} L196,${g}`} fill={OR} {...line} />
      <path d={`M150,${g - 96} L130,${g - 112} M150,${g - 96} L170,${g - 112}`} {...line} />
      <path d={`M330,${g} L330,${g - 64}`} {...line} />
      <g data-sock>
        <path d={`M330,${g - 64} L378,${g - 59} L378,${g - 51} L330,${g - 54} Z`} fill={OR} {...line} />
        <path d={`M346,${g - 62.5} L346,${g - 52.5} M362,${g - 61} L362,${g - 52}`} stroke={WHITE} strokeWidth={3} />
      </g>
    </g>
  );
}

/** terminal, jet bridge, parked plane, marshaller and the tower: anchored bottom-right (x ≤ 0); ground at y = −GROUND */
export function RightField({ ground }: { ground: number }) {
  const g = -ground;
  return (
    <g>
      {/* terminal */}
      <rect x={-772} y={g - 88} width={566} height={8} fill={L1} {...line} />
      <rect x={-762} y={g - 80} width={546} height={80} fill={WHITE} {...line} />
      <rect x={-750} y={g - 66} width={522} height={26} fill={INK} opacity={0.85} />
      {Array.from({ length: 37 }, (_, i) => (
        <path key={i} d={`M${-736 + i * 14},${g - 66} L${-736 + i * 14},${g - 40}`} stroke={WHITE} strokeOpacity={0.45} />
      ))}
      {[-704, -592, -452, -330].map((x, i) => (
        <rect key={x} data-win={i} x={x} y={g - 64} width={12} height={22} fill={OR} opacity={0} />
      ))}
      <rect x={-500} y={g - 30} width={44} height={30} fill={L2} {...line} />
      <path d={`M-478,${g - 30} L-478,${g}`} {...line} />
      <rect x={-622} y={g - 122} width={254} height={32} fill={WHITE} {...line} />
      <path d={`M-560,${g - 90} L-560,${g - 88} M-430,${g - 90} L-430,${g - 88}`} {...line} />
      <g transform={`translate(-608 ${g - 116}) scale(0.226)`} dangerouslySetInnerHTML={{ __html: `<g transform="translate(-32 -492)">${WORDMARK_MARKUP}</g>` }} />
      <rect x={-330} y={g - 102} width={36} height={14} fill={L1} {...line} />
      <rect x={-286} y={g - 98} width={22} height={10} fill={L1} {...line} />
      {/* jet bridge to the parked plane */}
      <path d={`M-762,${g - 58} L-846,${g - 42} L-846,${g - 26} L-762,${g - 40} Z`} fill={L1} {...line} />
      <path d={`M-820,${g - 30} L-820,${g}`} {...line} />
      <rect x={-826} y={g - 8} width={12} height={8} fill={L2} {...line} />
      {/* parked plane: tap it */}
      <g data-park className="cursor-target" data-cursor-label="Hop" transform={`translate(-952 ${g - 21})`}>
        <g data-b>
          <Plane k={0.95} />
        </g>
      </g>
      {/* marshaller waving the plane in */}
      <g transform={`translate(-798 ${g})`}>
        <Person color={INK} />
        <g data-wand="l" transform="translate(-3 -14)">
          <path d="M0,0 L-10,-8" stroke={OR} strokeWidth={2.4} strokeLinecap="round" />
        </g>
        <g data-wand="r" transform="translate(3 -14)">
          <path d="M0,0 L10,-8" stroke={OR} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      </g>
      {/* tower */}
      <rect x={-196} y={g - 52} width={122} height={52} fill={L1} {...line} />
      <rect x={-148} y={g - 26} width={18} height={26} fill={L2} {...line} />
      {[-186, -116, -94].map((x) => (
        <rect key={x} x={x} y={g - 42} width={12} height={10} fill={GLASS} />
      ))}
      <rect x={-148} y={g - 214} width={28} height={162} fill={WHITE} {...line} />
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M-148,${g - 82 - i * 28} L-120,${g - 82 - i * 28}`} stroke={INK} strokeOpacity={0.3} />
      ))}
      <rect x={-166} y={g - 222} width={64} height={8} fill={WHITE} {...line} />
      <path d={`M-172,${g - 262} L-96,${g - 262} L-102,${g - 222} L-166,${g - 222} Z`} fill={GLASS} {...line} />
      {[-150, -134, -118].map((x) => (
        <path key={x} d={`M${x},${g - 262} L${x},${g - 222}`} stroke={WHITE} strokeOpacity={0.35} />
      ))}
      <path d={MARK_D} fill={OR} transform={`translate(-156 ${g - 250}) scale(0.32) translate(-79 -529)`} />
      <rect x={-178} y={g - 270} width={88} height={8} fill={WHITE} {...line} />
      <path d={`M-134,${g - 270} L-134,${g - 298}`} {...line} />
      <circle data-lamp cx={-134} cy={g - 302} r={4} fill={OR} />
      <path d={`M-90,${g - 52} L-90,${g - 66}`} {...line} />
      <ellipse data-radar cx={-90} cy={g - 68} rx={13} ry={4} fill={WHITE} {...line} />
      {/* radio bubble, grows left from the cab */}
      <g data-radio opacity={0}>
        <rect data-radio-box x={-420} y={g - 300} width={236} height={26} rx={6} fill={INK} />
        <path d={`M-186,${g - 292} l10 5 -10 5z`} fill={INK} />
        <text
          data-radio-text
          x={-198}
          y={g - 283}
          textAnchor="end"
          fill={WHITE}
          fontSize={10.5}
          fontFamily="var(--font-geist-mono), ui-monospace, monospace"
          letterSpacing="0.04em"
        />
      </g>
      <rect data-tower className="cursor-target" data-cursor-label="Radio" x={-180} y={g - 310} width={96} height={310} fill="transparent" />
    </g>
  );
}

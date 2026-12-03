import { forwardRef } from "react";
import { CONTOURS, PLANE_D, ROUTE_D, TICKS } from "./geometry";
import s from "./RouteMap.module.css";

export type ChartRefs = {
  route: React.Ref<SVGPathElement>;
  flown: React.Ref<SVGPathElement>;
  trail: React.Ref<SVGPathElement>;
  trailGrad: React.Ref<SVGLinearGradientElement>;
  plane: React.Ref<SVGGElement>;
  shadow: React.Ref<SVGEllipseElement>;
  contours: React.Ref<SVGGElement>;
  grid: React.Ref<SVGGElement>;
  drawMask: React.Ref<SVGPathElement>;
  needle: React.Ref<SVGGElement>;
  hdg: React.Ref<SVGTextElement>;
};

const MONO = { fontFamily: "var(--font-geist-mono), ui-monospace, monospace" };

type Props = {
  /** "full": route already flown, plane parked on CRZ (reduced motion / no JS). */
  mode: "live" | "full";
  refs?: Partial<ChartRefs>;
  breathe?: boolean;
  idPrefix: string;
};

/** The aeronautical chart. Decorative: the real information is in the HTML buttons and panel. */
const ChartSvg = forwardRef<SVGSVGElement, Props>(function ChartSvg({ mode, refs = {}, breathe, idPrefix }, ref) {
  const hatch = `${idPrefix}-hatch`;
  const grad = `${idPrefix}-trail`;
  const mask = `${idPrefix}-draw`;
  const blur = `${idPrefix}-blur`;
  const full = mode === "full";
  return (
    <svg ref={ref} viewBox="0 0 1440 560" className="absolute inset-0 size-full" aria-hidden="true">
      <defs>
        <pattern id={hatch} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 0 V8" stroke="#141414" strokeOpacity="0.1" strokeWidth="2" />
        </pattern>
        <linearGradient id={grad} ref={refs.trailGrad} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F4511E" stopOpacity="0" />
          <stop offset="1" stopColor="#F4511E" stopOpacity="0.25" />
        </linearGradient>
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="560">
          {/* Reveals the dashed planned route as it "draws" in on first view. */}
          <path
            ref={refs.drawMask}
            d={ROUTE_D}
            fill="none"
            stroke="#fff"
            strokeWidth="8"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={0}
          />
        </mask>
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      <g ref={refs.grid}>
        <path d="M300 0 V560 M660 0 V560 M1020 0 V560 M1380 0 V560 M0 140 H1440 M0 420 H1440" stroke="#141414" strokeOpacity="0.06" fill="none" />
        <g fontSize="10" fill="#141414" fillOpacity="0.35" letterSpacing="1" style={MONO}>
          <text x="276" y="548">79°E</text>
          <text x="636" y="548">80°E</text>
          <text x="996" y="548">81°E</text>
          <text x="10" y="134">08°N</text>
          <text x="10" y="414">07°N</text>
        </g>
      </g>

      <g ref={refs.contours}>
        {CONTOURS.map((c, i) => (
          <path key={i} d={c.d} fill="none" stroke="#141414" strokeOpacity={c.o} />
        ))}
      </g>

      {/* restricted area */}
      <path d="M560 40 L700 28 L760 110 L690 160 L580 140 Z" fill={`url(#${hatch})`} stroke="#141414" strokeOpacity="0.25" strokeDasharray="1 4" />
      <text x="600" y="92" fontSize="10" fill="#141414" fillOpacity="0.5" style={MONO}>
        R-01 · NO GUESSWORK
      </text>

      {/* launch control zone */}
      <circle cx="1080" cy="200" r="150" fill="none" stroke="#F4511E" strokeOpacity="0.35" strokeDasharray="8 6" />
      <circle cx="1080" cy="200" r="240" fill="none" stroke="#F4511E" strokeOpacity="0.18" strokeDasharray="8 6" className={breathe ? s.breathe : undefined} />
      <text x="1080" y="44" textAnchor="middle" fontSize="10" fill="#B93A12" fillOpacity="0.75" letterSpacing="1.2" style={MONO}>
        LAUNCH CONTROL ZONE · SFC–FL350
      </text>

      {/* compass rose (VOR): live. The needle follows the plane's heading and sways a little, the dial pulses like a beacon */}
      <circle cx="100" cy="88" r="64" fill="#eff1f2" fillOpacity="0.6" stroke="#141414" strokeOpacity="0.25" />
      <g stroke="#141414" strokeOpacity="0.35">
        {TICKS.map((t, i) => (
          <line key={i} {...t} />
        ))}
      </g>
      {!full && <circle cx="100" cy="88" r="64" fill="none" stroke="#F4511E" className={s.vorPulse} />}
      <g ref={refs.needle} transform={full ? "rotate(70 100 88)" : undefined}>
        <g className={full ? undefined : s.needleSway}>
          <path d="M100 42 L106 88 L100 134 L94 88 Z" fill="#141414" fillOpacity="0.25" />
          <path d="M100 42 L106 88 L94 88 Z" fill="#F4511E" />
        </g>
      </g>
      <circle cx="100" cy="88" r="3.5" fill="#fff" stroke="#141414" strokeOpacity="0.5" />
      <g fontSize="10" fill="#141414" fillOpacity="0.5" textAnchor="middle" letterSpacing="1" style={MONO}>
        <text x="100" y="16">N</text>
        <text x="100" y="170">VOR FLY · 112.40</text>
        <text ref={refs.hdg} x="100" y="186" fill="#B93A12" fillOpacity="1">HDG 070°</text>
      </g>

      {/* flight levels */}
      <g fontSize="11" fill="#141414" fillOpacity="0.4" textAnchor="end" letterSpacing="1" style={MONO}>
        <text x="1400" y="104">FL350</text>
        <text x="1400" y="224">FL250</text>
        <text x="1400" y="344">FL150</text>
        <text x="1400" y="464">FL050</text>
      </g>

      {/* planned route (drawn in through the mask on first view) */}
      <path
        ref={refs.route}
        d={ROUTE_D}
        fill="none"
        stroke="#141414"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeDasharray="2 10"
        strokeLinecap="round"
        mask={full ? undefined : `url(#${mask})`}
      />
      {/* contrail: last ~8% of the flown path, fading to its tail */}
      {!full && (
        <path
          ref={refs.trail}
          d={ROUTE_D}
          fill="none"
          stroke={`url(#${grad})`}
          strokeWidth="8"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="0 1"
        />
      )}
      {/* flown route */}
      <path
        ref={refs.flown}
        d={ROUTE_D}
        fill="none"
        stroke="#F4511E"
        strokeWidth="3"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={full ? 0 : 1}
      />

      {/* shadow + plane */}
      <ellipse ref={refs.shadow} rx="11" ry="4" fill="#141414" fillOpacity="0.12" filter={`url(#${blur})`} cx="0" cy="0" style={{ opacity: full ? 0 : undefined }} />
      <g ref={refs.plane} transform={full ? "translate(1330 60) rotate(70) translate(-12 -12)" : "translate(-100 -100)"}>
        <circle cx="12" cy="12" r="22" fill="#f7f8f8" stroke="#141414" strokeOpacity="0.12" />
        <path d={PLANE_D} fill="#141414" />
      </g>
    </svg>
  );
});

export default ChartSvg;

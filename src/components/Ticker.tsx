import { Plane } from "./ui";

const items = ["From idea to takeoff", "Built to climb", "Clear skies ahead", "Flying worldwide", "Smooth landings", "One clear flight path"];

export default function Ticker() {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-line py-4" aria-label={items.join(", ")}>
      <div className="flex w-max motion-safe:animate-marquee" aria-hidden>
        {[0, 1].map((k) => (
          <ul key={k} className="flex shrink-0">
            {row.map((t, i) => (
              <li key={i} className="flex items-center gap-[42px] pr-[42px] font-mono text-[13px] uppercase tracking-[0.16em] text-ink">
                {t}
                <Plane className="size-[14px] rotate-90 text-orange" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

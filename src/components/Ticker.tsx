import { Plane } from "./ui";

/* A departures board that never stops: each line is a "flight" of what software should feel like. */
const flights = [
  { no: "FD 101", text: "Ship it, then fly it", st: "On time" },
  { no: "FD 204", text: "Bugs grounded before boarding", st: "Cleared" },
  { no: "FD 307", text: "Zero-turbulence deploys", st: "Departed" },
  { no: "FD 412", text: "Your spreadsheets, now on autopilot", st: "Boarding" },
  { no: "FD 518", text: "Pages that load before you blink", st: "On time" },
  { no: "FD 623", text: "Fasten your roadmap", st: "Boarding" },
  { no: "FD 731", text: "No layovers between idea and launch", st: "Cleared" },
  { no: "FD 846", text: "Ranking above the clouds", st: "Climbing" },
  { no: "FD 952", text: "Legacy systems, safely landed", st: "Landed" },
];

const TONE: Record<string, string> = {
  "On time": "bg-[#e8f5ec] text-[#15803d]",
  Cleared: "bg-[#e8f5ec] text-[#15803d]",
  Landed: "bg-[#e8f5ec] text-[#15803d]",
  Boarding: "bg-[#fff1eb] text-[#b93a12]",
  Climbing: "bg-[#fff1eb] text-[#b93a12]",
  Departed: "bg-cream text-muted",
};

export default function Ticker() {
  return (
    <div className="group relative overflow-hidden border-y border-line bg-paper" role="region" aria-label="Departures">
      <p className="sr-only">{flights.map((f) => `${f.no}: ${f.text}, ${f.st}.`).join(" ")}</p>

      {/* fixed board label; the strip slides under it */}
      <div className="absolute inset-y-0 left-0 z-10 flex items-center bg-gradient-to-r from-paper from-70% to-transparent pl-4 pr-10 sm:pl-8 lg:pl-[72px]" aria-hidden>
        <span className="flex items-center gap-2 rounded-md bg-ink px-2.5 py-1.5 font-mono text-[10.5px] tracking-[0.16em] text-paper">
          <Plane className="size-[12px] rotate-45 text-orange" />
          DEPARTURES
        </span>
      </div>
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-paper to-transparent" aria-hidden />

      <div className="flex w-max py-[14px] motion-safe:animate-marquee group-hover:[animation-play-state:paused]" style={{ animationDuration: "70s" }} aria-hidden>
        {[0, 1].map((k) => (
          <ul key={k} className="flex shrink-0">
            {flights.map((f) => (
              <li key={f.no} className="flex items-center gap-3 pr-10 font-mono text-[12px] uppercase tracking-[0.14em] text-ink sm:text-[12.5px]">
                <span className="text-muted">{f.no}</span>
                <span className="whitespace-nowrap">{f.text}</span>
                <span className={`rounded-full px-2 py-[3px] text-[10px] tracking-[0.12em] ${TONE[f.st]}`}>{f.st}</span>
                <Plane className="ml-4 size-[12px] rotate-90 text-orange/70" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

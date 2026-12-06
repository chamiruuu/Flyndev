import Link from "next/link";

/**
 * Connecting flights at the end of a flight log: a short departures list. Each landed project is a row that
 * opens its case study; projects still in progress follow, greyed, marked "In flight". One column on every
 * screen, so it reads the same on a phone.
 */
export type Connection = { slug: string; no: string; to: string; city: string; name: string; route: string; href: string | null };

export default function ConnectingFlights({ flights }: { flights: Connection[] }) {
  return (
    <ul className="mt-6 overflow-hidden rounded-card border border-line bg-paper shadow-float">
      {flights.map((f, i) => {
        const body = (
          <>
            <span
              className={`grid size-[56px] shrink-0 place-items-center rounded-xl sm:size-[64px] ${f.href ? "bg-orange text-ink" : "bg-cream text-faint"}`}
            >
              <span className="wide text-[20px] leading-none sm:text-[22px]">{f.to}</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className={`text-[17px] font-semibold sm:text-[19px] ${f.href ? "text-ink" : "text-muted"}`}>{f.name}</span>
                <span className="font-mono text-micro text-faint">{f.no}</span>
              </span>
              <span className="mt-1 block font-mono leading-[1.6] sm:truncate text-micro text-faint">
                To {f.city.charAt(0) + f.city.slice(1).toLowerCase()} · {f.route}
              </span>
            </span>
            {f.href ? (
              <span className="flex shrink-0 items-center gap-2 text-[15px] font-medium text-ink">
                <span className="hidden sm:inline">Board</span>
                <span className="grid size-9 place-items-center rounded-full bg-ink text-paper transition-transform duration-300 [transition-timing-function:var(--ease)] group-hover:translate-x-1">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M4 12h16M14 6l6 6-6 6" />
                  </svg>
                </span>
              </span>
            ) : (
              <span className="shrink-0 rounded-[6px] bg-cream px-2 py-1 font-mono text-micro text-faint">IN FLIGHT</span>
            )}
          </>
        );
        return (
          <li key={f.slug} data-enter="row" className={i > 0 ? "border-t border-line" : ""}>
            {f.href ? (
              <Link href={f.href} className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-canvas sm:gap-6 sm:px-6 sm:py-5">
                {body}
              </Link>
            ) : (
              <div className="flex items-center gap-4 px-4 py-4 sm:gap-6 sm:px-6 sm:py-5" aria-label={`${f.name}: still in flight, case study coming`}>
                {body}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/footer/Footer";
import { Button, Plane, SectionHead } from "@/components/ui";
import { projects, type Project } from "@/lib/site";

export const metadata: Metadata = {
  title: "Flights — Every project we've flown · Flyndev",
  description: "Every Flyndev project as a flight: where the client started, where they landed, and what we built to get them there.",
};

const DOT: Record<Project["cls"], string> = { air: "bg-orange", land: "bg-[#22a55b]", pre: "bg-[#a8a29e]" };

function FlightCard({ p, i }: { p: Project; i: number }) {
  return (
    <article id={p.no.toLowerCase()} className="scroll-mt-28 overflow-hidden rounded-[22px] border border-line bg-paper shadow-[0_30px_60px_-46px_rgb(20_20_20/0.45)]">
      <header className="flex items-center justify-between gap-3 bg-orange px-5 py-3 font-mono text-[11px] tracking-[0.14em] text-paper sm:px-6">
        <span className="truncate">
          FLYNDEV · BOARDING PASS · <b className="font-medium">{p.no}</b>
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {p.sample && <span className="rounded border border-paper/60 px-1.5 py-[1px] text-[9.5px]">SAMPLE</span>}
          {p.svc}
        </span>
      </header>

      <div className="grid sm:grid-cols-[minmax(0,1fr)_200px]">
        <div className="p-5 sm:p-7">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="font-display text-[44px] font-medium leading-none tracking-[-0.04em] sm:text-[56px]">CMB</p>
              <p className="mt-1 font-mono text-[10.5px] tracking-[0.14em] text-muted">COLOMBO</p>
            </div>
            <div className="mb-6 flex flex-1 items-center gap-2 text-orange" aria-hidden>
              <span className="h-px flex-1 border-t border-dashed border-[#d6d0c8]" />
              <Plane className="size-[16px] rotate-90" />
              <span className="h-px flex-1 border-t border-dashed border-[#d6d0c8]" />
            </div>
            <div className="text-right">
              <p className="font-display text-[44px] font-medium leading-none tracking-[-0.04em] sm:text-[56px]">{p.to}</p>
              <p className="mt-1 font-mono text-[10.5px] tracking-[0.14em] text-muted">{p.toL}</p>
            </div>
          </div>
          <p className="mt-5 border-y border-line py-2.5 font-mono text-[11px] tracking-[0.14em] text-ink">{p.route}</p>
          <h2 className="mt-5 text-[22px] font-medium tracking-[-0.02em]">{p.name.charAt(0) + p.name.slice(1).toLowerCase()}</h2>
          <p className="mt-2 max-w-[60ch] text-[15.5px] leading-[1.6] text-muted">{p.brief}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {p.cargo.map((c) => (
              <li key={c} className="rounded-full border border-line bg-cream px-3 py-1 text-[13px] text-ink-2">
                {c}
              </li>
            ))}
          </ul>
        </div>

        {/* the stub, torn off along the dashed line */}
        <aside className="grid grid-cols-3 gap-4 border-t border-dashed border-[#d6d0c8] bg-[#fbfaf7] p-5 font-mono text-[10px] tracking-[0.14em] text-muted sm:grid-cols-1 sm:content-start sm:border-l sm:border-t-0 sm:p-6">
          <p>
            FLIGHT
            <b className="mt-1 block text-[13px] font-medium text-ink">{p.no}</b>
          </p>
          <p>
            GATE · SEAT
            <b className="mt-1 block text-[13px] font-medium text-ink">
              {p.gate} · {i + 1}A
            </b>
          </p>
          <p>
            STATUS
            <b className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-ink">
              <i className={`size-[7px] rounded-full ${DOT[p.cls]}`} />
              {p.st}
            </b>
          </p>
        </aside>
      </div>
    </article>
  );
}

export default function FlightsPage() {
  const kinds = new Set(projects.map((p) => p.svc)).size;
  return (
    <>
      <Nav />
      <main className="pb-20 pt-[120px] sm:pt-[140px]">
        <SectionHead
          className="wrap"
          as="h1"
          index="FD"
          label="All flights"
          meta={`${String(projects.length).padStart(2, "0")} flights · ${String(kinds).padStart(2, "0")} kinds of work`}
          title={
            <>
              Every flight we&apos;ve <span className="accent">flown.</span>
            </>
          }
          hint={
            <>
              <i className="size-[7px] rounded-full bg-orange" /> Airborne
              <i className="ml-3 size-[7px] rounded-full bg-[#22a55b]" /> Landed
              <i className="ml-3 size-[7px] rounded-full bg-[#a8a29e]" /> Boarding
            </>
          }
        >
          Each project as a flight: where the client started, where they landed and what we built to get them there.
          Passes marked sample are demo content until real projects replace them.
        </SectionHead>

        <div className="wrap mt-12 grid gap-6 lg:grid-cols-2">
          {projects.map((p, i) => (
            <FlightCard key={p.no} p={p} i={i} />
          ))}
        </div>

        <div className="wrap mt-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[22px] border border-line bg-[#fbfaf7] p-6 sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="label">Next departure</p>
              <p className="h-display mt-3 text-[clamp(30px,3.6vw,44px)]">
                Your project could be <span className="accent">FLY-{String(projects.length + 1).padStart(3, "0")}.</span>
              </p>
            </div>
            <Button href="/contact" label="Radio the tower" />
          </div>
        </div>
      </main>
      <Footer base="/" />
    </>
  );
}

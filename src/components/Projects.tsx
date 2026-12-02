import { projects } from "@/lib/site";
import BoardingPassStack from "./selected-work/BoardingPassStack";
import { Eyebrow, Heading } from "./ui";

export default function Projects() {
  const kinds = new Set(projects.map((p) => p.svc)).size;
  const stats = [
    { k: String(projects.length).padStart(2, "0"), v: "Flights logged" },
    { k: String(kinds).padStart(2, "0"), v: "Kinds of flight" },
    { k: "CMB", v: "Every route starts here" },
  ];
  return (
    <section id="flights" className="flex min-h-[100svh] flex-col justify-center py-20 sm:py-24 lg:pb-8 lg:pt-[92px]">
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-end lg:gap-16">
        <div>
          <Eyebrow label="Flights · Selected work" />
          <Heading pre="Where we've " accent="been." className="mt-4 text-[clamp(44px,5.6vw,76px)]" />
        </div>
        <div>
          <p className="lede">
            Every project is a flight: a client, a starting point and a destination, each built around one real problem.
            Flip through the passes, then tear the stub to open its flight log.
          </p>
          <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-line pt-4">
            {stats.map((s) => (
              <div key={s.v}>
                <dt className="sr-only">{s.v}</dt>
                <dd className="font-display text-[30px] font-medium leading-none tracking-[-0.03em] text-ink">{s.k}</dd>
                <dd className="mt-2 font-mono text-[10.5px] uppercase leading-[1.35] tracking-[0.12em] text-muted">{s.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="wrap mt-8">
        <BoardingPassStack projects={projects} />
      </div>
    </section>
  );
}

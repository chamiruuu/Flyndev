import { projects } from "@/lib/site";
import BoardingPassStack from "./selected-work/BoardingPassStack";
import { SectionHead } from "./ui";

export default function Projects() {
  return (
    <section id="flights" className="section lg:!pb-8">
      <SectionHead
        className="wrap"
        index="02"
        label="Flights"
        meta={`Selected work · ${String(projects.length).padStart(2, "0")} passes`}
        title={
          <>
            Where we&apos;ve <span className="accent">been.</span>
          </>
        }
        hint={
          <>
            {/* arrow keys on desktop, swiping on touch screens */}
            <span className="hidden items-center gap-2 lg:flex">
              <kbd className="rounded-md border border-line-strong px-1.5 py-0.5 font-mono text-micro">←</kbd>
              <kbd className="rounded-md border border-line-strong px-1.5 py-0.5 font-mono text-micro">→</kbd>
              to flip passes
            </span>
            <span className="lg:hidden">Swipe to flip passes</span>
          </>
        }
      >
        Real projects, flown end to end. Each pass is one flight: who we flew with, where they started, where they
        landed and what we built to get them there.
      </SectionHead>

      <div className="wrap mt-12 lg:mt-8">
        <BoardingPassStack projects={projects} />
      </div>
    </section>
  );
}

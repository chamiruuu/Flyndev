import { projects } from "@/lib/site";
import BoardingPassStack from "./selected-work/BoardingPassStack";
import { SectionHead } from "./ui";

export default function Projects() {
  return (
    <section id="flights" className="flex min-h-[100svh] flex-col justify-center py-20 sm:py-24 lg:pb-4 lg:pt-[84px]">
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
            <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px]">←</kbd>
            <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px]">→</kbd>
            or swipe to flip passes
          </>
        }
      >
        Real projects, flown end to end. Each pass is one flight: who we flew with, where they started, where they
        landed and what we built to get them there.
      </SectionHead>

      <div className="wrap mt-8">
        <BoardingPassStack projects={projects} />
      </div>
    </section>
  );
}

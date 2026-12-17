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
        meta="Selected work"
        title={
          <>
            Where we&apos;ve <span className="accent">been.</span>
          </>
        }
      >
        Real projects, flown end to end. Each pass is one flight: who we flew with, where they started, where they
        landed and what we built to get them there.
      </SectionHead>

      <div className="wrap mt-12 lg:mt-8" data-arrive="print">
        <BoardingPassStack projects={projects} />
      </div>
    </section>
  );
}

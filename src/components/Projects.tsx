import { projects } from "@/lib/site";
import BoardingPassStack from "./selected-work/BoardingPassStack";
import { Eyebrow, Heading } from "./ui";

export default function Projects() {
  return (
    <section id="flights" className="py-20 sm:py-28 lg:py-[120px]">
      <div className="wrap text-center">
        <Eyebrow label="Flights" className="justify-center" />
        <Heading pre="Where we've " accent="been." className="mt-4 text-[clamp(44px,5.6vw,72px)]" />
        <p className="lede mx-auto mt-5 max-w-[671px]">
          A look at some of the projects we&apos;ve brought to life through thoughtful design, engineering and technology.
          Each one represents a unique challenge, a different perspective and a solution built with purpose.
        </p>
      </div>

      <div className="wrap mt-12">
        {/* The stack is transparent and designed to sit on cream #FFF5ED. */}
        <div className="rounded-[24px] bg-[#FFF5ED] px-3 pb-6 pt-10 sm:px-8 sm:pt-14 lg:px-16">
          <BoardingPassStack projects={projects} />
        </div>
      </div>
    </section>
  );
}

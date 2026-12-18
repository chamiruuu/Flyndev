import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/footer/Footer";
import FlightList from "@/components/flights/FlightList";
import PageEntrance from "@/components/PageEntrance";
import { Button, SectionHead } from "@/components/ui";
import { isLanded, projects } from "@/lib/site";

export const metadata: Metadata = {
  title: "Flights · Selected work · Flyndev",
  description: "Finished Flyndev projects. Open any one to read its flight log, from the first brief to landing.",
  alternates: { canonical: "/flights" },
};

export default function FlightsPage() {
  const landed = projects.filter(isLanded);
  return (
    <>
      <Nav />
      <main data-entrance className="pb-20 pt-[120px] sm:pt-[140px]">
        <SectionHead
          className="wrap"
          as="h1"
          index="02"
          label="All flights"
          meta={`${String(landed.length).padStart(2, "0")} projects landed`}
          title={
            <>
              Selected <span className="accent">work.</span>
            </>
          }
        >
          Finished projects only. Open any one to read its flight log, from the first brief to landing.
        </SectionHead>

        <FlightList projects={landed} />

        <div className="wrap mt-24">
          <div data-enter="lift" className="flex flex-col items-start justify-between gap-6 border-t border-dashed border-line-strong pt-8 sm:flex-row sm:items-center">
            <div>
              <p className="h-display text-[clamp(30px,3.2vw,40px)]">
                Your project could be <span className="accent !text-ink">next.</span>
              </p>
              <p className="mt-3 text-[16px] text-muted">Tell us where you are and where you want to land.</p>
            </div>
            <Button href="/contact" label="Book a flight" />
          </div>
        </div>
      </main>
      <Footer base="/" />
      <PageEntrance />
    </>
  );
}

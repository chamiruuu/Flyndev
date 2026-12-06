import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/footer/Footer";
import NotFoundBoard from "@/components/NotFoundBoard";
import PageEntrance from "@/components/PageEntrance";
import { Button, SectionLabel } from "@/components/ui";

export const metadata: Metadata = {
  title: "Flight not found · Flyndev",
  robots: { index: false },
};

/** Any address with no page behind it lands here: a cancelled flight on the departures board. */
export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="pb-24 pt-[120px] sm:pt-[140px]">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:gap-20">
          <div>
            <SectionLabel index="404" label="Off the map" />
            <h1 data-enter="head" className="h-display mt-8 text-[clamp(44px,5.4vw,80px)]">
              This flight isn&apos;t on the <span className="accent">board.</span>
            </h1>
            <p data-enter="lift" className="lede mt-6">
              The page you were heading for has moved or never took off. Here is where you can go instead.
            </p>
            <div data-enter="lift" className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button href="/" label="Back to the home page" />
              <Button href="/flights" label="See all flights" variant="ghost" />
            </div>
          </div>
          <div data-enter="pop">
            <NotFoundBoard />
          </div>
        </div>
      </main>
      <Footer base="/" />
      <PageEntrance />
    </>
  );
}

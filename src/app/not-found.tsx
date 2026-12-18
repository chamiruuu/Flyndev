import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/footer/Footer";
import PageEntrance from "@/components/PageEntrance";
import LostInAirspace from "@/components/notfound/LostInAirspace";

export const metadata: Metadata = {
  title: "Lost in airspace · Flyndev",
  robots: { index: false },
};

/** Any address with no page behind it lands here: a lost plane holding over a dotted 404. */
export default function NotFound() {
  return (
    <>
      <Nav />
      <main data-entrance>
        <LostInAirspace />
      </main>
      <Footer base="/" />
      <PageEntrance />
    </>
  );
}

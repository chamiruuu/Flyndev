import type { Metadata } from "next";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Ticker from "@/components/Ticker";
import WhatWeFly from "@/components/WhatWeFly";
import Projects from "@/components/Projects";
import RouteMap from "@/components/route/RouteMap";
import Hangar from "@/components/hangar/Hangar";
import Approach from "@/components/Approach";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/footer/Footer";
import FlightProgress from "@/components/FlightProgress";
import SectionEntrance from "@/components/SectionEntrance";
import SectionPager from "@/components/SectionPager";
import SectionArrivals from "@/components/SectionArrivals";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <WhatWeFly />
        <Projects />
        <RouteMap />
        <Hangar />
        <Approach />
        <Testimonials />
      </main>
      <Footer />
      <FlightProgress />
      <SectionEntrance />
      <SectionPager />
      <SectionArrivals />
    </>
  );
}

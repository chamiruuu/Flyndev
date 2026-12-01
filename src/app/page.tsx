import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Ticker from "@/components/Ticker";
import WhatWeFly from "@/components/WhatWeFly";
import Projects from "@/components/Projects";
import Process from "@/components/Process";
import Hangar from "@/components/Hangar";
import Approach from "@/components/Approach";
import Testimonials from "@/components/Testimonials";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Ticker />
        <WhatWeFly />
        <Projects />
        <Process />
        <Hangar />
        <Approach />
        <Testimonials />
      </main>
      <Footer />
    </>
  );
}

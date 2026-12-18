import type { Metadata } from "next";
import Nav from "@/components/Nav";
import PageEntrance from "@/components/PageEntrance";
import Footer from "@/components/footer/Footer";
import { SectionHead } from "@/components/ui";
import FlightPlanForm from "./FlightPlanForm";
import { footer, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Radio us — Contact Flyndev",
  description: "File a flight plan: tell Flyndev what you want to build, and the tower radios back.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <Nav />
      <main data-entrance className="pb-20 pt-[120px] sm:pt-[140px]">
        <SectionHead
          as="h1"
          className="wrap"
          index="RX"
          label="Radio us"
          meta="Flyndev tower · CMB · APP 118.70"
          title={
            <>
              File your <span className="accent">flight plan.</span>
            </>
          }
          hint={<>Replies within {footer.replyTime}</>}
        >
          Tell us where you are and where you want to be. A few lines is enough to start; we&apos;ll radio back with
          questions, a rough route and what it would take.
        </SectionHead>

        <div className="wrap mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-12">
          <FlightPlanForm email={site.email} />

          <aside className="flex flex-col gap-4">
            <div className="rounded-card border border-line bg-paper p-6">
              <p className="label">Direct frequency</p>
              <a href={`mailto:${site.email}`} className="mt-3 block break-all text-[19px] font-medium tracking-[-0.01em] text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-orange">
                {site.email}
              </a>
              <a
                href={`https://instagram.com/${site.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-[15px] text-muted hover:text-ink"
              >
                Instagram · @{site.instagram} ↗
              </a>
            </div>
            <div className="rounded-card border border-line bg-canvas p-6 font-mono text-label text-muted">
              <p className="label">Tower hours</p>
              <p className="mt-3 text-[13px] text-ink">
                {footer.availability}
              </p>
              <p className="mt-1">COLOMBO TIME (UTC+5:30)</p>
              <p className="mt-4 border-t border-line pt-4">{site.hq}</p>
            </div>
            <ol className="rounded-card border border-line bg-paper p-6 text-[15px] leading-[1.55] text-muted">
              <li className="label mb-3">After you radio in</li>
              {[
                "We read your plan and reply with questions.",
                "A short call to agree the route and scope.",
                "A written flight plan with price and timeline.",
              ].map((t, i) => (
                <li key={t} className="flex gap-3 py-1.5">
                  <span className="font-mono text-label text-orange-ink">{String(i + 1).padStart(2, "0")}</span>
                  {t}
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </main>
      <Footer base="/" />
      <PageEntrance />
    </>
  );
}

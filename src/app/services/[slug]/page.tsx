import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/footer/Footer";
import PageEntrance from "@/components/PageEntrance";
import ConnectingFlights from "@/components/flights/ConnectingFlights";
import { Button, SectionLabel } from "@/components/ui";
import { servicePages } from "@/data/servicePages";
import { services } from "@/data/services";
import { isLanded, projects, routeSteps, site } from "@/lib/site";

/**
 * One page per service (owner, 2026-12-07), so each can be found for what clients search. Built only from pieces
 * the site already has: the flight-log header, cards, the shared route steps and the connecting-flights list.
 */

const title = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();
const find = (slug: string) => {
  const page = servicePages.find((x) => x.slug === slug);
  const svc = page && services.find((s) => s.no === page.no);
  return page && svc ? { page, svc } : null;
};

export function generateStaticParams() {
  return servicePages.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const f = find(slug);
  if (!f) return {};
  return { title: f.page.metaTitle, description: f.page.metaDescription, alternates: { canonical: `/services/${slug}` } };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = find(slug);
  if (!f) notFound();
  const { page, svc } = f;
  const flights = page.flights ? projects.filter((p) => p.svc === page.flights) : [];
  const others = servicePages.filter((p) => p.slug !== slug);

  // schema.org: this service, offered by the studio described in the root layout, plus its one question
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: svc.title,
      serviceType: svc.title,
      description: svc.description,
      url: `${site.url}/services/${slug}`,
      areaServed: "Worldwide",
      provider: { "@id": `${site.url}/#studio` },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: [{ "@type": "Question", name: page.q, acceptedAnswer: { "@type": "Answer", text: page.a } }],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
      <Nav />
      <main data-entrance className="pb-24 pt-[120px] sm:pt-[140px]">
        {/* ---------- hero ---------- */}
        <header className="wrap">
          <div data-enter="lift" className="flex h-7 items-center justify-between gap-4">
            <span className="flex items-center gap-3 text-[15px] font-semibold">
              <Link href="/#services" className="text-[13px] font-medium text-muted hover:text-ink">
                ← All services
              </Link>
              <span className="w-8 border-t border-dashed border-line-strong" aria-hidden />
              <span className="font-mono text-[12px] font-normal text-faint">{svc.no}</span>
              {svc.title}
            </span>
            <span className="hidden font-mono text-micro text-faint sm:block">{svc.callsign}</span>
          </div>
          <div className="mt-10 max-w-[760px]">
            <h1 data-enter="head" className="h-display text-[clamp(44px,5vw,76px)]">
              {page.heading[0]}
              <span className="accent">{page.heading[1]}</span>
            </h1>
            <p data-enter="lift" className="lede mt-6">
              {page.lede}
            </p>
            <p data-enter="lift" className="mt-6 max-w-[600px] border-l-2 border-orange pl-4 text-[15px] leading-[1.6] text-muted">
              <span className="font-semibold text-ink">Who it&apos;s for. </span>
              {page.whoFor}
            </p>
            <div data-enter="lift" className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button href="/contact" label="Radio us" />
              <Button href="/flights" label="See all flights" variant="ghost" />
            </div>
          </div>
        </header>

        {/* ---------- 01 included ---------- */}
        <section className="wrap pt-24">
          <SectionLabel index="01" label="What's included" meta={svc.callsign} />
          <h2 data-enter="head" className="h-section mt-8">
            What this flight <span className="accent">carries.</span>
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2">
            {svc.includes.map((inc, i) => (
              <li key={inc} data-enter="pop" className="rounded-card border border-line bg-paper p-6 shadow-float">
                <span className="font-mono text-micro text-orange-ink">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-[18px] font-semibold">{inc}</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-muted">{page.cards[i]}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- 02 how it runs: the same route as the home page ---------- */}
        <section className="wrap pt-24">
          <SectionLabel index="02" label="How it runs" meta="Brief to cruise" />
          <h2 data-enter="head" className="h-section mt-8">
            From brief to <span className="accent">takeoff.</span>
          </h2>
          <ol className="mt-10 border-t border-line">
            {routeSteps.map((s, i) => (
              <li key={s.code} data-enter="row" className="grid grid-cols-[48px_minmax(0,1fr)] gap-5 border-b border-line py-5">
                <span className="grid size-10 place-items-center rounded-full border border-line-strong font-mono text-[12px]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block text-[18px] font-semibold">{s.name}</span>
                  <span className="mt-1.5 block text-[15px] leading-[1.6] text-muted">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- 03 one plain question ---------- */}
        <section className="wrap pt-24">
          <SectionLabel index="03" label="Asked often" />
          <div data-enter="pop" className="mt-8 rounded-card border border-line bg-paper p-6 shadow-float sm:p-8">
            <h2 className="text-[20px] font-semibold sm:text-[22px]">{page.q}</h2>
            <p className="mt-3 max-w-[640px] text-[16px] leading-[1.65] text-muted">{page.a}</p>
          </div>
        </section>

        {/* ---------- flights flown for this service ---------- */}
        {flights.length > 0 && (
          <section className="wrap pt-24" aria-labelledby="svc-flights">
            <SectionLabel index="04" label="Flown before" />
            <h2 id="svc-flights" data-enter="head" className="h-section mt-8">
              Flights we&apos;ve <span className="accent">flown.</span>
            </h2>
            <ConnectingFlights
              flights={flights.map((x) => ({
                slug: x.slug,
                no: x.no,
                to: x.to,
                city: x.toL,
                name: title(x.name),
                route: x.route,
                href: isLanded(x) ? `/flights/${x.slug}` : null,
              }))}
            />
          </section>
        )}

        {/* ---------- the other services ---------- */}
        <nav className="wrap pt-24" aria-label="Other services">
          <SectionLabel index={flights.length > 0 ? "05" : "04"} label="Other services" />
          <ul className="mt-8 grid gap-x-8 border-t border-line sm:grid-cols-2">
            {others.map((o) => {
              const s = services.find((x) => x.no === o.no)!;
              return (
                <li key={o.slug} data-enter="row" className="border-b border-line">
                  <Link href={`/services/${o.slug}`} className="group flex items-center gap-4 py-4">
                    <span className="font-mono text-[12px] text-faint">{s.no}</span>
                    <span className="flex-1 text-[17px] font-semibold">{s.title}</span>
                    <span aria-hidden className="text-orange transition-transform duration-300 [transition-timing-function:var(--ease)] group-hover:translate-x-1">
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </main>
      <Footer base="/" />
      <PageEntrance />
    </>
  );
}

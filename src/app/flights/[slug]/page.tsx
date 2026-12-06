import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/footer/Footer";
import { MOCK } from "@/components/selected-work/mocks";
import { SectionLabel } from "@/components/ui";
import { logFor } from "@/lib/flightLogs";
import { isLanded, projects } from "@/lib/site";

const title = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: `${title(p.name)} · Flight log · Flyndev`, description: p.brief };
}

const CHAPTERS = [
  ["01", "Pre-flight", "preflight"],
  ["02", "Takeoff", "takeoff"],
  ["03", "Cruise", "cruise"],
  ["04", "Turbulence", "turbulence"],
  ["05", "Landing", "landing"],
  ["06", "Debrief", "debrief"],
] as const;

const WAVE = Array.from({ length: 64 }, (_, i) => 6 + Math.round(Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 30));

/**
 * Where the three turbulence pins sit on wide screens. x/y are points ON the SVG path below (viewBox 0 0 1000 560,
 * which maps 1:1 to the 560px-tall box), so each dot's centre lands exactly on the line at any width.
 */
const PINS = [
  { x: 230, y: 280, above: true },
  { x: 520, y: 270, above: false },
  { x: 800, y: 280, above: true },
];

export default async function FlightLogPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const log = logFor(slug, p);
  const next = projects.filter((x) => x.slug !== slug && isLanded(x));

  return (
    <>
      <Nav />
      <main className="pb-24 pt-[120px] sm:pt-[140px]">
        {/* ---------- hero ---------- */}
        <header className="wrap">
          <div className="flex h-7 items-center justify-between gap-4">
            <span className="flex items-center gap-3 text-[15px] font-semibold">
              <Link href="/flights" className="text-[13px] font-medium text-muted hover:text-ink">
                ← All flights
              </Link>
              <span className="w-8 border-t border-dashed border-line-strong" aria-hidden />
              <span className="font-mono text-[12px] font-normal text-faint">{p.no}</span>
              {title(p.name)}
            </span>
            <span className="hidden text-[13px] font-medium text-faint sm:block">Flight log · {title(p.svc)}</span>
          </div>
          <div className="mt-10 grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="min-w-0">
              <h1 className="h-display text-[clamp(44px,5vw,76px)]">
                {log.title[0]}
                <span className="accent">{log.title[1]}</span>
              </h1>
              <p className="lede mt-6">{log.lede}</p>
              {/* the facts as a boarding-pass stub (owner, 2026-12-06: the boxed table had to go), same band and
                  perforation language as the passes on the home page */}
              <div className="relative mt-10 max-w-[560px] overflow-hidden rounded-2xl bg-paper shadow-float ring-1 ring-line">
                <div className="flex items-center justify-between gap-4 bg-orange px-5 py-3 font-mono text-micro tracking-[0.14em] text-ink">
                  <span className="truncate">
                    {p.no} · {p.name}
                  </span>
                  <span className="shrink-0">FLIGHT FACTS</span>
                </div>
                {[log.facts.slice(0, 2), log.facts.slice(2)].map((row, r) => (
                  <div key={r}>
                    {/* the perforation between the two rows, punched at both edges */}
                    {r > 0 && (
                      <div aria-hidden className="relative mx-5 border-t-2 border-dashed border-line-strong sm:mx-6">
                        <span className="absolute -left-[30px] top-[-11px] size-5 rounded-full bg-paper ring-1 ring-inset ring-line sm:-left-[34px]" />
                        <span className="absolute -right-[30px] top-[-11px] size-5 rounded-full bg-paper ring-1 ring-inset ring-line sm:-right-[34px]" />
                      </div>
                    )}
                    <dl className="grid grid-cols-2 gap-x-8 px-5 py-5 sm:px-6">
                      {row.map((f) => (
                        <div key={f.k}>
                          <dt className="font-mono text-micro text-faint">{f.k}</dt>
                          <dd className="mt-2 text-[18px] font-semibold leading-tight">{f.v}</dd>
                          <dd className="mt-1 text-[13px] leading-snug text-muted">{f.sub}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
            <figure className="overflow-hidden rounded-card border border-line bg-paper shadow-float">
              <figcaption className="flex justify-between bg-ink px-5 py-2.5 font-mono text-micro text-canvas">
                <span>COCKPIT VIEW · SCREEN 01</span>
                <span className="text-orange">● LIVE</span>
              </figcaption>
              <div aria-hidden className="aspect-[16/10] [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: MOCK[p.mock] }} />
            </figure>
          </div>
        </header>

        <div className="wrap flex items-start gap-12">
          <div className="min-w-0 flex-1">
            {/* ---------- 01 pre-flight ---------- */}
            <section id="preflight" className="scroll-mt-28 pt-24">
              <SectionLabel index="01" label="Pre-flight" meta="The brief" />
              <h2 className="h-section mt-8">
                Where they <span className="accent">started.</span>
              </h2>
              <div className="mt-8 overflow-hidden rounded-card border border-line bg-paper shadow-float">
                <div className="flex justify-between bg-ink px-5 py-3 text-[13px] font-semibold text-canvas">
                  <span>Before Flyndev</span>
                  <span className="font-mono text-micro font-normal text-faint">PROBLEM · IMPACT</span>
                </div>
                {log.before.map((b) => (
                  <div key={b.title} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-2 border-t border-line px-5 py-4">
                    <span className="font-mono text-label">{b.title}</span>
                    <span className="font-mono text-micro text-orange-ink">{b.tag}</span>
                    <span className="col-span-2 text-[15px] text-muted">{b.text}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* ---------- 02 takeoff ---------- */}
            <section id="takeoff" className="scroll-mt-28 pt-24">
              <SectionLabel index="02" label="Takeoff" meta="The plan" />
              <h2 className="h-section mt-8">
                How we got it <span className="accent">off the ground.</span>
              </h2>
              <ol className="mt-10 border-t border-line">
                {log.steps.map((s, i) => (
                  <li key={s.title} className="grid grid-cols-[48px_minmax(0,1fr)] gap-5 border-b border-line py-5">
                    <span className="grid size-10 place-items-center rounded-full border border-line-strong font-mono text-[12px]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span>
                      <span className="block text-[18px] font-semibold">{s.title}</span>
                      <span className="mt-1.5 block text-[15px] leading-[1.6] text-muted">{s.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            {/* ---------- 03 cruise ---------- */}
            <section id="cruise" className="scroll-mt-28 pt-24">
              <SectionLabel index="03" label="Cruise" meta="The build" />
              <h2 className="h-section mt-8">
                What we <span className="accent">built.</span>
              </h2>
              <div className="mt-10 grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                {log.screens.map((s, i) => (
                  <figure
                    key={s.label}
                    className={`overflow-hidden rounded-card border border-line bg-paper shadow-float ${i === 0 ? "md:row-span-2" : ""}`}
                  >
                    <figcaption className="border-b border-line px-4 py-2.5 font-mono text-micro text-muted">{s.label}</figcaption>
                    {i === 0 ? (
                      <div aria-hidden className="aspect-[16/10] md:aspect-auto md:h-[calc(100%-37px)] [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: MOCK[p.mock] }} />
                    ) : (
                      <div className="grid aspect-[16/7] place-items-center bg-cream font-mono text-micro text-faint">[ screenshot ]</div>
                    )}
                    {/* phones: each screen carries its own text right under it */}
                    <div className="border-t border-line px-4 py-4 md:hidden">
                      <p className="text-[15px] font-semibold">{s.title}</p>
                      <p className="mt-1 text-[14px] leading-[1.6] text-muted">{s.text}</p>
                    </div>
                  </figure>
                ))}
              </div>
              {/* wide screens: one row of descriptions under all the screens (owner's pick) */}
              <div className="mt-6 hidden gap-6 border-t border-dashed border-line-strong pt-5 md:grid md:grid-cols-3">
                {log.screens.map((s) => (
                  <div key={s.label}>
                    <p className="font-mono text-micro text-orange-ink">{s.label.split(" · ")[0]}</p>
                    <p className="mt-1.5 text-[15px] font-semibold">{s.title}</p>
                    <p className="mt-1 text-[14px] leading-[1.6] text-muted">{s.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* ---------- 04 turbulence: a timeline along the flight path ---------- */}
            <section id="turbulence" className="scroll-mt-28 pt-24">
              <SectionLabel index="04" label="Turbulence" meta="The bumps" />
              <h2 className="h-section mt-8">
                What got in the <span className="accent">way.</span>
              </h2>

              {/* wide screens: cards pinned above and below a winding path */}
              <div className="relative mt-8 hidden h-[560px] lg:block">
                <svg viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden className="absolute inset-0 h-full w-full">
                  <path
                    d="M0 300 C 120 300, 160 250, 230 280 S 330 330, 400 300 S 470 240, 520 270 S 600 340, 680 300 S 760 250, 800 280 S 900 300, 1000 290"
                    fill="none"
                    stroke="#f4511e"
                    strokeWidth="2"
                    strokeDasharray="2 8"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span className="absolute left-0 top-[316px] font-mono text-micro text-faint">TAKEOFF · WEEK 1</span>
                <span className="absolute right-0 top-[316px] font-mono text-micro text-ok">LANDED</span>
                {log.bumps.map((b, i) => {
                  const pin = PINS[i % PINS.length];
                  const card = (
                    <div className="rounded-2xl border border-line bg-paper p-4 shadow-float">
                      <p className="font-mono text-micro text-orange-ink">T{i + 1} · {b.week.toUpperCase()}</p>
                      <p className="mt-2 text-[16px] font-semibold">{b.title}</p>
                      <p className="mt-1.5 text-[13px] leading-[1.55] text-muted">{b.text}</p>
                      <p className="mt-3 font-mono text-micro text-ok">● CLEARED IN {b.cleared.toUpperCase()}</p>
                    </div>
                  );
                  const stem = <span className="mx-auto block h-14 w-0 border-l border-dashed border-line-strong" />;
                  return (
                    <div
                      key={b.title + i}
                      className="absolute size-0"
                      style={{ left: `${pin.x / 10}%`, top: pin.y }}
                    >
                      {/* the dot is centred on the path point itself */}
                      <span className="absolute left-0 top-0 grid size-[34px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-orange font-mono text-[11px] shadow-[0_0_0_6px_#fff1eb]">
                        T{i + 1}
                      </span>
                      {/* the card hangs off the dot, above or below, by a fixed stem */}
                      <div className={`absolute left-0 w-[260px] -translate-x-1/2 ${pin.above ? "bottom-[17px]" : "top-[17px]"}`}>
                        {pin.above ? (
                          <>
                            {card}
                            {stem}
                          </>
                        ) : (
                          <>
                            {stem}
                            {card}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* phones and tablets: the same path, running down the page */}
              <ol className="mt-10 border-l border-dashed border-orange pl-6 lg:hidden">
                {log.bumps.map((b, i) => (
                  <li key={b.title + i} className="relative pb-8 last:pb-0">
                    <span className="absolute -left-[42px] top-0 grid size-[34px] place-items-center rounded-full bg-orange font-mono text-[11px] shadow-[0_0_0_6px_#fff1eb]">
                      T{i + 1}
                    </span>
                    <div className="rounded-2xl border border-line bg-paper p-4 shadow-float">
                      <p className="font-mono text-micro text-orange-ink">{b.week.toUpperCase()}</p>
                      <p className="mt-2 text-[16px] font-semibold">{b.title}</p>
                      <p className="mt-1.5 text-[14px] leading-[1.55] text-muted">{b.text}</p>
                      <p className="mt-3 font-mono text-micro text-ok">● CLEARED IN {b.cleared.toUpperCase()}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* ---------- 05 landing: before and after ---------- */}
            <section id="landing" className="scroll-mt-28 pt-24">
              <SectionLabel index="05" label="Landing" meta="The result" />
              <h2 className="h-section mt-8">
                Where they <span className="accent">landed.</span>
              </h2>
              <p className="lede mt-6">What changed once it went live. Each row is a problem from Pre-flight and where it ended up.</p>
              <div className="mt-8 overflow-hidden rounded-card border border-line bg-paper shadow-float">
                <div className="hidden grid-cols-[160px_minmax(0,1fr)_32px_minmax(0,1fr)] gap-4 border-b border-line px-6 py-3.5 text-[12px] font-medium text-muted md:grid">
                  <span>What</span>
                  <span>Before Flyndev</span>
                  <span />
                  <span className="text-ink">After landing</span>
                </div>
                {log.landing.map((l) => (
                  <div
                    key={l.what}
                    className="grid gap-2 border-b border-line px-5 py-5 md:grid-cols-[160px_minmax(0,1fr)_32px_minmax(0,1fr)] md:items-center md:gap-4 md:px-6"
                  >
                    <span className="font-mono text-micro text-faint">{l.what}</span>
                    <span className="text-[16px] text-faint line-through decoration-line-strong">{l.before}</span>
                    <span className="text-[20px] text-orange md:text-center" aria-hidden>
                      →
                    </span>
                    <span>
                      <span className="block text-[17px] font-semibold">{l.after}</span>
                      <span className="mt-1.5 inline-block rounded-[5px] bg-ok-soft px-2 py-0.5 font-mono text-micro text-ok">{l.proof}</span>
                    </span>
                  </div>
                ))}
                <div className="flex flex-wrap justify-between gap-3 bg-canvas px-6 py-3.5 text-[13px] text-muted">
                  <span>{log.landedNote}</span>
                  <span className="font-mono text-micro text-ok">● {p.st}</span>
                </div>
              </div>
            </section>

            {/* ---------- 06 debrief ---------- */}
            <section id="debrief" className="scroll-mt-28 pt-24">
              <SectionLabel index="06" label="Debrief" meta="Passenger note" />
              <h2 className="h-section mt-8">
                In their own <span className="accent">words.</span>
              </h2>
              <figure className="mt-8 rounded-card border border-line bg-paper p-6 shadow-float">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full border border-line text-[12px] font-semibold">CN</span>
                  <figcaption>
                    <span className="block text-[15px] font-semibold">{log.quote.name}</span>
                    <span className="block text-[12px] text-faint">{log.quote.role}</span>
                  </figcaption>
                </div>
                <blockquote className="mt-6 font-mono text-[18px] leading-[1.6] sm:text-[20px]">
                  <span className="text-orange">&gt;</span> {log.quote.text}
                  <span className="ml-1.5 inline-block h-5 w-2.5 translate-y-[3px] bg-orange [animation:caret_1s_steps(1)_infinite]" aria-hidden />
                </blockquote>
                <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-canvas p-3" aria-hidden>
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-orange">
                    <svg width="14" height="16" viewBox="0 0 14 16" fill="currentColor">
                      <path d="M1 1.5v13l12-6.5z" />
                    </svg>
                  </span>
                  <span className="flex h-10 min-w-0 flex-1 items-center gap-[3px] overflow-hidden">
                    {WAVE.map((h, i) => (
                      <i key={i} className={`w-[3px] shrink-0 rounded-sm ${i < 18 ? "bg-orange" : "bg-line-strong"}`} style={{ height: h }} />
                    ))}
                  </span>
                  <span className="font-mono text-[11px] text-muted">0:42</span>
                </div>
                <p className="mt-3 text-[12px] text-faint">Voice note coming soon. Placeholder until the client&apos;s recording is added.</p>
              </figure>
            </section>
          </div>

          {/* the altitude rail: chapter links that stay in view */}
          <aside aria-label="Flight log chapters" className="sticky top-28 hidden w-[150px] shrink-0 pt-24 xl:block">
            <p className="font-mono text-micro text-faint">ALTITUDE</p>
            <p className="mt-1 font-mono text-[18px] font-medium">32,000 FT</p>
            <ol className="mt-6 border-l border-dashed border-line-strong pl-5">
              {CHAPTERS.map(([n, t, id]) => (
                <li key={id} className="relative py-2.5">
                  <i className="absolute -left-[25px] top-[15px] size-[9px] rounded-full border border-line-strong bg-paper" />
                  <a href={`#${id}`} className="text-[13px] font-medium text-faint hover:text-ink">
                    {n} {t}
                  </a>
                </li>
              ))}
            </ol>
          </aside>
        </div>

        {/* ---------- connecting flights: luggage tags on the belt ---------- */}
        {next.length > 0 && (
          <section aria-label="Connecting flights" className="wrap pt-28">
            <div className="flex items-center gap-4 rounded-[14px] bg-orange px-5 py-4 text-ink shadow-[0_20px_40px_-26px_rgba(244,81,30,0.8)] sm:gap-5 sm:px-6">
              <span className="grid size-[52px] shrink-0 place-items-center rounded-[10px] bg-ink text-orange" aria-hidden>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" className="rotate-45">
                  <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" />
                </svg>
              </span>
              <h2 className="h-display flex-1 text-[clamp(28px,3.4vw,40px)]">Connecting flights</h2>
              <span className="flex items-center gap-3">
                <span className="hidden font-mono text-label leading-none sm:block">{next.length} MORE</span>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="block shrink-0">
                  <path d="M4 12h16M14 6l6 6-6 6" />
                </svg>
              </span>
            </div>
            <p className="mt-4 text-[15px] text-muted">Your bags are on the belt. Grab a tag to board the next case study.</p>
            <div className="relative mt-8 pb-7">
              <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 hidden h-[120px] rounded-[60px] md:block shadow-[inset_0_10px_18px_-10px_rgba(20,20,20,0.35),0_0_0_10px_#eceff0]"
                style={{ background: "repeating-linear-gradient(90deg,#d9dde0 0 46px,#cbd0d3 46px 48px)" }}
              />
              <ul className="relative flex flex-wrap justify-center gap-9">
                {next.map((x, i) => (
                  <li key={x.slug} style={{ marginTop: 40 + [0, 24, 8][i % 3] }}>
                    <Link
                      href={`/flights/${x.slug}`}
                      className="relative block w-[210px] rounded-[14px_14px_18px_18px] bg-paper px-[18px] pb-[18px] pt-4 shadow-[0_0_0_1px_#e1e4e6,0_24px_40px_-22px_rgba(20,20,20,0.45)] transition-transform duration-500 [transition-timing-function:var(--ease)] hover:!rotate-0 hover:-translate-y-1.5"
                      style={{ transform: `rotate(${[-6, 3, -2][i % 3]}deg)` }}
                    >
                      <span aria-hidden className="absolute -top-[34px] left-1/2 h-[34px] w-0.5 -translate-x-1/2 bg-faint" />
                      <span aria-hidden className="mx-auto block size-4 rounded-full shadow-[inset_0_0_0_2px_#cbd0d3]" />
                      <span className="-mx-[18px] mt-3.5 block bg-orange px-[18px] py-1.5 font-mono text-micro">{x.no} · PRIORITY</span>
                      <span className="wide mt-4 block text-center text-[44px] leading-none">{x.to}</span>
                      <span className="mt-3 block text-center text-[16px] font-semibold">{title(x.name)}</span>
                      <span className="mt-1.5 block text-center font-mono text-[10px] tracking-[0.06em] text-muted">{x.route}</span>
                      <span
                        aria-hidden
                        className="mt-4 block h-7"
                        style={{ background: "repeating-linear-gradient(90deg,#141414 0 2px,transparent 2px 4px,#141414 4px 5px,transparent 5px 8px)" }}
                      />
                      <span className="mt-3 block text-center font-mono text-label">
                        BOARD <span className="text-orange">→</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer base="/" />
    </>
  );
}

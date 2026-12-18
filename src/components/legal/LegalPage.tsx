import Nav from "@/components/Nav";
import Footer from "@/components/footer/Footer";
import PageEntrance from "@/components/PageEntrance";
import { SectionHead } from "@/components/ui";
import type { LegalBlock, LegalDoc } from "@/lib/legal";
import { footer, site } from "@/lib/site";

const n2 = (i: number) => String(i + 1).padStart(2, "0");

function Block({ b }: { b: LegalBlock }) {
  if (typeof b === "string") return <p className="mt-4 text-[16px] leading-[1.75] text-muted">{b}</p>;
  if ("list" in b)
    return (
      <ul className="mt-4 flex flex-col gap-2.5">
        {b.list.map((li) => (
          <li key={li} className="flex gap-3 text-[16px] leading-[1.65] text-muted">
            <span aria-hidden className="mt-[11px] h-px w-3 shrink-0 bg-orange" />
            {li}
          </li>
        ))}
      </ul>
    );
  return (
    <p className="mt-4 text-[16px] leading-[1.75] text-muted">
      Write to{" "}
      <a href={`mailto:${site.email}`} className="text-ink underline decoration-line decoration-2 underline-offset-4 hover:decoration-orange">
        {site.email}
      </a>{" "}
      and we will reply within {footer.replyTime}.
    </p>
  );
}

/**
 * Shared layout for /privacy and /terms: the page heading, a "short version" card, then numbered sections with a
 * sticky contents list on wide screens. Same type, labels and motion as the rest of the site.
 */
export default function LegalPage({
  index,
  label,
  title,
  intro,
  doc,
}: {
  index: string;
  label: string;
  title: React.ReactNode;
  intro: string;
  doc: LegalDoc;
}) {
  return (
    <>
      <Nav />
      <main data-entrance className="pb-24 pt-[120px] sm:pt-[140px]">
        <SectionHead as="h1" className="wrap" index={index} label={label} meta={`Last updated ${doc.updated}`} title={title}>
          {intro}
        </SectionHead>

        <div className="wrap mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-20">
          {/* contents: sticky on wide screens */}
          <nav aria-label="On this page" className="hidden lg:block">
            <div data-enter="lift" className="sticky top-28">
              <p className="label text-faint">On this page</p>
              <ol className="mt-4 border-l border-dashed border-line-strong">
                {doc.sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="flex gap-3 py-1.5 pl-4 text-[13.5px] text-muted transition-colors hover:text-ink">
                      <span className="font-mono text-micro leading-[20px] text-faint">{n2(i)}</span>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <article className="min-w-0 max-w-[720px]">
            {/* the short version, for people who will not read the rest */}
            <div data-enter="pop" className="rounded-card border border-line bg-paper p-6 shadow-float sm:p-8">
              <p className="label text-faint">The short version</p>
              <ol className="mt-5 grid gap-4 sm:grid-cols-2">
                {doc.summary.map((t, i) => (
                  <li key={t} className="flex gap-3 text-[16px] font-medium leading-[1.5]">
                    <span className="font-mono text-micro leading-[24px] text-orange-ink">{n2(i)}</span>
                    {t}
                  </li>
                ))}
              </ol>
            </div>

            {doc.sections.map((s, i) => (
              <section key={s.id} id={s.id} data-enter="lift" className="scroll-mt-28 border-b border-line py-10 last:border-b-0">
                <h2 className="flex items-baseline gap-4">
                  <span className="font-mono text-[12px] text-orange-ink">{n2(i)}</span>
                  <span className="h-display text-[clamp(24px,2.2vw,30px)] leading-[1.1]">{s.title}</span>
                </h2>
                {s.body.map((b, k) => (
                  <Block key={k} b={b} />
                ))}
              </section>
            ))}
          </article>
        </div>
      </main>
      <Footer base="/" />
      <PageEntrance />
    </>
  );
}

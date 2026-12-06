"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/site";
import { MOCK } from "@/components/selected-work/mocks";

const title = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

/**
 * The /flights project list (owner, 2026-12-06: "maybe just a list of projects"): one big row per finished
 * project with its screenshot; the whole row opens the case study. Filter pills by kind of work.
 */
export default function FlightList({ projects }: { projects: Project[] }) {
  const kinds = ["All", ...Array.from(new Set(projects.map((p) => p.svc)))];
  const [kind, setKind] = useState("All");
  const shown = projects.filter((p) => kind === "All" || p.svc === kind);

  // switching a filter: the rows that remain glide back in, one after another
  const listRef = useRef<HTMLUListElement>(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    [...(listRef.current?.children ?? [])].forEach((li, i) =>
      li.animate(
        [
          { opacity: 0, transform: "translateY(14px)", filter: "blur(6px)" },
          { opacity: 1, transform: "none", filter: "blur(0)" },
        ],
        { duration: 600, delay: i * 70, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" },
      ),
    );
  }, [kind]);

  return (
    <div className="wrap mt-10">
      {kinds.length > 2 && (
        <div data-enter="lift" className="flex flex-wrap gap-2" role="group" aria-label="Filter by kind of work">
          {kinds.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`h-[34px] rounded-full border px-3.5 text-[13px] font-medium transition-colors ${
                kind === k ? "border-ink bg-ink text-canvas" : "border-line bg-paper text-ink-2 hover:border-line-strong"
              }`}
            >
              {k === "All" ? k : title(k)}
            </button>
          ))}
        </div>
      )}

      {/* phones: the project list sits on plain white, edge to edge (the moving grid behind it was distracting, owner 2026-12-06); the rest of the page keeps the grid */}
      <ul ref={listRef} className="mt-6 border-t border-ink max-md:mx-[calc(50%-50vw)] max-md:bg-paper max-md:px-[calc(50vw-50%)]">
        {shown.map((p) => (
          <li key={p.no} data-enter="row" className="border-b border-line">
            <Link
              href={`/flights/${p.slug}`}
              className="group grid grid-cols-[minmax(0,1fr)_48px] items-center gap-x-6 gap-y-5 px-2 py-7 transition-colors duration-300 hover:bg-orange-soft sm:px-4 md:grid-cols-[64px_minmax(0,1fr)_190px_220px_48px] md:gap-8"
            >
              <span className="hidden font-mono text-[12px] text-faint md:block">{p.no}</span>
              <span className="min-w-0">
                <span className="font-mono text-[11px] text-faint md:hidden">{p.no}</span>
                <span className="h-display block text-[34px] transition-transform duration-500 [transition-timing-function:var(--ease)] group-hover:translate-x-2 sm:text-[44px]">
                  {title(p.name)}
                </span>
                <span className="mt-2.5 block max-w-[52ch] text-[15px] leading-[1.5] text-muted">{p.brief}</span>
              </span>
              <span className="col-span-2 font-mono text-micro md:col-span-1">
                <span className="block text-faint">{p.svc}</span>
                <span className="mt-1.5 block text-ink">{p.route}</span>
                <span className="mt-1.5 flex items-center gap-1.5 text-ok">
                  <i className="size-[7px] rounded-full bg-ok-dot" />
                  {p.st}
                  {p.sample && <span className="ml-1 rounded border border-line-strong px-1 text-faint">SAMPLE</span>}
                </span>
              </span>
              <span
                aria-hidden
                className="col-span-2 block aspect-[16/10] overflow-hidden rounded-xl bg-cream md:col-span-1 [&>svg]:h-full [&>svg]:w-full [&>svg]:transition-transform [&>svg]:duration-700 [&>svg]:[transition-timing-function:var(--ease)] group-hover:[&>svg]:scale-[1.04]"
                dangerouslySetInnerHTML={{ __html: MOCK[p.mock] }}
              />
              <span className="row-start-1 col-start-2 grid size-12 place-items-center self-start rounded-full border border-line-strong text-[18px] transition-colors duration-300 group-hover:border-orange group-hover:bg-orange md:row-start-auto md:col-start-auto md:self-center">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

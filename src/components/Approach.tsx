"use client";

import { useState } from "react";
import { Eyebrow } from "./ui";

const items = [
  ["Plan", "Agreed before we build", "Wireframes and scope are signed off first, so there are no surprises halfway through."],
  ["Progress", "Visible, never guessed", "Follow a live flight path in Hangar, with a weekly update in your Flight Log."],
  ["Terms", "In writing, in plain English", "One master agreement and a short project sheet. 50% to start, 50% on completion, two revision rounds included."],
  ["Pilot", "One accountable person", "You deal directly with the person building your project. No handoffs, no account managers."],
  ["Ownership", "Yours once paid", "You own the finished product. Full handover happens after the final payment."],
  ["Aftercare", "30 days of free fixes", "Anything that breaks after launch gets fixed free for the first 30 days."],
];

export default function Approach() {
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const count = checked.filter(Boolean).length;
  const ready = count === items.length;
  const toggle = (i: number) => setChecked((c) => c.map((v, k) => (k === i ? !v : v)));

  return (
    <section className="py-20 sm:py-28 lg:py-[120px]">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,560px)_minmax(0,692px)] lg:justify-between">
        <div>
          <Eyebrow label="The flight plan" />
          <h2 className="h-display mt-4 text-[clamp(44px,5.6vw,72px)]">
            A different approach. A better <span className="accent">journey.</span>
          </h2>
          <p className="lede mt-6 max-w-[543px]">
            Choosing the right technology partner makes all the difference. At Flyndev, we believe great results come from
            understanding your business, making informed decisions and keeping everything transparent. From the first
            conversation to the final delivery, we put clarity, collaboration and purpose at the centre of every project.
          </p>

          {/* status card reacts to the checklist */}
          <div className="mt-8 max-w-[543px] rounded-2xl border border-white/10 bg-night p-5 sm:p-6">
            <span className="font-mono text-[11px] tracking-[0.16em] text-white/55">FLYNDEV · PRE-FLIGHT STATUS</span>
            <div
              className={`mt-4 flex items-center gap-3 rounded-lg border px-4 py-4 font-mono text-[14px] tracking-[0.18em] transition-colors sm:text-[16px] ${
                ready ? "border-[#3ccf7c]/50 bg-[#3ccf7c]/10 text-[#3ccf7c]" : "border-amber/40 bg-amber/10 text-amber"
              }`}
              aria-live="polite"
            >
              <span className={`size-3 rounded-full ${ready ? "bg-[#3ccf7c]" : "bg-amber motion-safe:animate-pulse"}`} />
              {ready ? "CLEARED FOR TAKEOFF" : count ? "CHECKING ITEMS" : "AWAITING CHECKS"}
            </div>
            <div className="mt-4 flex gap-1.5">
              {checked.map((c, i) => (
                <span key={i} className={`h-[4px] flex-1 rounded-full transition-colors ${c ? (ready ? "bg-[#3ccf7c]" : "bg-amber") : "bg-white/10"}`} />
              ))}
            </div>
            <div className="mt-3 flex justify-between font-mono text-[11px] tracking-[0.14em] text-white/55">
              <span>{count} / 6 CHECKED</span>
              <span>CLIENT-READY</span>
            </div>
          </div>
        </div>

        <div className="relative rounded-[20px] border border-white/15 bg-night p-5 text-paper shadow-[0_40px_80px_-40px_rgba(0,0,0,.5)] sm:p-8">
          {["left-3 top-3", "right-3 top-3", "left-3 bottom-3", "right-3 bottom-3"].map((c) => (
            <span key={c} className={`absolute size-[6px] rounded-full bg-white/20 ${c}`} aria-hidden />
          ))}
          <div className="flex justify-between border-b border-white/10 pb-4 font-mono text-[11px] tracking-[0.16em]">
            <span>PRE-FLIGHT CHECKLIST</span>
            <span className="hidden text-white/50 sm:inline">CHALLENGE / RESPONSE</span>
          </div>
          <ul>
            {items.map(([k, r, d], i) => (
              <li key={k} className="border-b border-dashed border-white/10 last:border-0">
                <label className="flex cursor-pointer gap-4 py-4">
                  <input type="checkbox" className="peer sr-only" checked={checked[i]} onChange={() => toggle(i)} />
                  <span className="mt-0.5 grid size-[22px] shrink-0 place-items-center rounded-[5px] border border-white/40 transition peer-checked:border-amber peer-checked:bg-amber peer-focus-visible:ring-2 peer-focus-visible:ring-amber">
                    {checked[i] && (
                      <svg viewBox="0 0 16 16" className="size-3.5 text-ink" aria-hidden>
                        <path d="M3 8.5l3 3 7-7" stroke="currentColor" strokeWidth="2.2" fill="none" />
                      </svg>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12.5px] uppercase tracking-[0.16em]">
                      <span>{k}</span>
                      <span className="hidden h-0 min-w-[20px] flex-1 border-t border-dotted border-white/30 sm:block" />
                      <span className="text-amber">{r}</span>
                    </span>
                    <span className={`mt-1 block text-[14px] leading-[1.45] transition-colors ${checked[i] ? "text-white/80" : "text-white/50"}`}>{d}</span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

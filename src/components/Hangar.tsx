"use client";

import { useState } from "react";
import { Eyebrow, Plane } from "./ui";

const features = [
  ["Live flight path", "Know exactly where your project is, any day of the week."],
  ["One-tap approvals", "Sign off designs in seconds. Every OK is saved with the date and time."],
  ["Files in one place", "Send text, photos and logins securely. Nothing lost in email."],
  ["Weekly updates", "A short note every week: what moved, and what comes next."],
  ["Invoices and receipts", "View, pay and download every invoice from one record."],
];

const stages = ["BRF", "PLN", "DSN", "BLD", "TST", "LNC", "CRZ"];

export default function Hangar() {
  const [on, setOn] = useState(0);
  const [approved, setApproved] = useState(false);

  return (
    <section id="about" className="py-20 sm:py-28 lg:py-[120px]">
      <div className="wrap grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        {/* portal mock */}
        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="relative overflow-hidden rounded-t-[999px] border border-line bg-[#efede8] px-4 pb-6 pt-24 sm:px-8 sm:pt-32">
            <div
              className="absolute inset-0 opacity-50"
              style={{ backgroundImage: "repeating-linear-gradient(90deg, rgba(20,20,20,.05) 0 1px, transparent 1px 34px)" }}
              aria-hidden
            />
            <p className="absolute left-1/2 top-12 -translate-x-1/2 font-mono text-[10px] tracking-[0.2em] text-muted sm:top-16">HANGAR 01 · CMB</p>

            <div className="relative ml-auto w-fit -rotate-2 rounded-xl border border-line bg-paper px-3 py-2 shadow-sm motion-safe:animate-float">
              <span className="flex items-center gap-2 text-[12px] font-medium">📄 brand-photos.zip</span>
              <span className="font-mono text-[9px] tracking-[0.14em] text-orange">UPLOADED ✓</span>
            </div>

            <div className="relative mt-4 rounded-2xl bg-paper p-4 shadow-[0_20px_40px_-24px_rgba(0,0,0,.35)] sm:p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9.5px] tracking-[0.14em] text-muted">FD-118 · [CLIENT NAME]</span>
                <span className="rounded-full bg-orange/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-orange">● BUILD</span>
              </div>
              <p className="mt-2 text-[16px] font-medium">Online store</p>
              <div className="relative mt-5 flex items-center justify-between">
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 border-t border-dashed border-ink/20" />
                <span className="absolute left-0 top-1/2 h-[2px] w-1/2 -translate-y-1/2 bg-orange" />
                {stages.map((s, i) => (
                  <span key={s} className="relative flex flex-col items-center">
                    <span
                      className={`grid place-items-center rounded-full ${
                        i < 3 ? "size-[9px] bg-ink" : i === 3 ? "size-[26px] bg-orange text-paper shadow-[0_0_0_6px_rgba(244,81,30,.15)]" : "size-[9px] border border-ink/30 bg-paper"
                      }`}
                    >
                      {i === 3 && <Plane className="size-[12px] rotate-90" />}
                    </span>
                  </span>
                ))}
              </div>
              <div className="mt-2 flex justify-between font-mono text-[8.5px] tracking-[0.1em] text-muted">
                {stages.map((s, i) => (
                  <span key={s} className={i === 3 ? "text-orange" : ""}>{s}</span>
                ))}
              </div>
            </div>

            <div className="relative mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rotate-1 rounded-2xl bg-paper p-4 shadow-sm">
                <span className="font-mono text-[9px] tracking-[0.14em] text-muted">NEEDS YOUR OK</span>
                <p className="mt-1 text-[14px] font-medium">Product page · v3</p>
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setApproved(true)}
                    className={`rounded-full px-3 py-1.5 text-[12px] transition ${approved ? "bg-[#22a55b] text-paper" : "bg-ink text-paper"}`}
                  >
                    {approved ? "Approved ✓" : "Approve"}
                  </button>
                  <button type="button" onClick={() => setApproved(false)} className="rounded-full border border-line px-3 py-1.5 text-[12px]">
                    Comment
                  </button>
                </div>
              </div>
              <div className="-rotate-2 rounded-2xl bg-ink p-4 text-paper shadow-sm">
                <span className="font-mono text-[9px] tracking-[0.14em] text-white/50">INV-0042</span>
                <p className="mt-1 text-[14px] font-medium">Milestone 2 of 3</p>
                <span className="mt-3 inline-block -rotate-6 rounded border border-orange px-2 py-0.5 font-mono text-[10px] tracking-[0.2em] text-orange">PAID</span>
              </div>
            </div>

            <div className="relative mt-5 flex items-center gap-3 rounded-full border border-line bg-paper px-3 py-2 text-[12px]">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-[10px] text-paper">F</span>
              Week 6: checkout connected to payments.
            </div>
          </div>
        </div>

        {/* copy */}
        <div>
          <Eyebrow label="Hangar · Your flight portal" />
          <h2 className="h-display mt-4 text-[clamp(44px,5.4vw,68px)]">
            Your whole <span className="accent">flight,</span>
            <br />
            in one place.
          </h2>
          <p className="lede mt-5 max-w-[560px]">
            Every client gets Hangar, a private portal for their project. No lost emails, no &ldquo;which version was
            it?&rdquo;, just one clear record from first brief to launch.
          </p>
          <ul className="mt-8 border-t border-line">
            {features.map(([t, d], i) => (
              <li key={t} className="border-b border-line">
                <button type="button" onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} className="flex w-full gap-4 py-4 text-left">
                  <span
                    className={`grid size-[24px] shrink-0 place-items-center rounded-full font-mono text-[9.5px] transition ${
                      on === i ? "bg-orange text-paper" : "border border-line text-muted"
                    }`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block text-[16px] font-medium">{t}</span>
                    <span className="mt-1 block text-[14px] text-muted">{d}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-ink">
            <span className="size-[6px] rounded-full bg-orange" /> INCLUDED WITH EVERY FLYNDEV PROJECT
          </span>
        </div>
      </div>
    </section>
  );
}

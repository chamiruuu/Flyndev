"use client";

import { useState } from "react";
import { services } from "@/data/services";

const TIMELINES = ["As soon as possible", "Within 1–3 months", "3 months or more", "Just exploring"];

/**
 * The flight plan form. The site has no form backend yet, so sending opens the visitor's own email
 * app with the plan written out, addressed to Flyndev. Nothing is stored or sent by the page itself.
 */
export default function FlightPlanForm({ email }: { email: string }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  const toggle = (t: string) => setPicked((p) => (p.includes(t) ? p.filter((x) => x !== t) : [...p, t]));

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const lines = [`Name: ${get("name")}`, `Email: ${get("email")}`];
    if (get("company")) lines.push(`Company: ${get("company")}`);
    if (picked.length) lines.push(`Services: ${picked.join(", ")}`);
    lines.push(`Timeline: ${get("timeline")}`, "", get("message"));
    const body = lines.join("\n");
    const subject = `Flight plan from ${get("name") || "a new passenger"}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  const field =
    "mt-2 w-full rounded-xl border border-line bg-paper px-4 py-3 text-[16px] text-ink outline-none transition placeholder:text-[#a8a29e] focus:border-ink focus:ring-4 focus:ring-orange/15";

  return (
    <form onSubmit={onSubmit} className="rounded-[22px] border border-line bg-[#fbfaf7] p-5 sm:p-8">
      <div className="flex items-center justify-between border-b border-line pb-4 font-mono text-[11px] tracking-[0.16em] text-muted">
        <span>FLIGHT PLAN · FORM FD-01</span>
        <span className="hidden sm:inline">ALL FIELDS MARKED * REQUIRED</span>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="block text-[14px] font-medium text-ink">
          Your name *
          <input name="name" required autoComplete="name" className={field} placeholder="Full name" />
        </label>
        <label className="block text-[14px] font-medium text-ink">
          Email *
          <input name="email" type="email" required autoComplete="email" className={field} placeholder="you@company.com" />
        </label>
        <label className="block text-[14px] font-medium text-ink sm:col-span-2">
          Company or project
          <input name="company" autoComplete="organization" className={field} placeholder="Optional" />
        </label>
      </div>

      <fieldset className="mt-6">
        <legend className="text-[14px] font-medium text-ink">What should we fly?</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {services.map((s) => {
            const on = picked.includes(s.title);
            return (
              <button
                key={s.no}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(s.title)}
                className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-[14px] transition-colors ${
                  on ? "border-ink bg-ink text-paper" : "border-line bg-paper text-ink hover:border-ink"
                }`}
              >
                <span className={`font-mono text-[10.5px] ${on ? "text-orange" : "text-muted"}`}>{s.no}</span>
                {s.title}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="text-[14px] font-medium text-ink">When do you want to take off?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {TIMELINES.map((t, i) => (
            <label key={t} className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-paper px-4 py-3 text-[15px] has-[:checked]:border-ink">
              <input type="radio" name="timeline" value={t} defaultChecked={i === 0} className="accent-[#f4511e]" />
              {t}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-6 block text-[14px] font-medium text-ink">
        Where are you now, and where do you want to be? *
        <textarea
          name="message"
          required
          rows={5}
          className={`${field} resize-y`}
          placeholder="A few lines about your business, the problem, and what a good result looks like."
        />
      </label>

      <div className="mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-[40ch] text-[13px] leading-[1.5] text-muted" aria-live="polite">
          {sent
            ? "Your email app should have opened with the plan written out. Press send there to radio it in."
            : "Sending opens your email app with this plan written out, addressed to us."}
        </p>
        <button
          type="submit"
          className="group inline-flex min-h-[52px] items-center gap-[10px] rounded-full bg-ink pl-6 pr-3 text-[16px] font-medium text-paper transition hover:bg-ink-2"
        >
          Radio the tower
          <span className="grid size-[30px] place-items-center rounded-full bg-orange transition-transform group-hover:translate-x-1">
            <svg viewBox="0 0 24 24" fill="none" className="size-[18px]" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
      </div>
    </form>
  );
}

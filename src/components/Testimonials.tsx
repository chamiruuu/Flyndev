"use client";

import { useEffect, useRef, useState } from "react";
import { Plane, SectionHead } from "./ui";

/*
 * Flight experiences as an arrivals hall: the arrivals board lists each passenger (client) who has
 * landed; picking one plays their note over the terminal PA at the gate display, word by word.
 * Placeholder passengers until real voice notes are recorded.
 */
const notes = [
  { flight: "FD 101", time: "09:40", from: "LON", gate: "B1", name: "[Client name]", role: "[Role · Company]", text: "Their voice note plays here with a light radio filter. Each word lights up as it is spoken, so visitors can read along in the client's own words.", dur: 42 },
  { flight: "FD 204", time: "11:15", from: "DXB", gate: "B2", name: "[Client name]", role: "[Role · Company]", text: "A second passenger note goes here. Swap in the real recording and transcript once the client sends it.", dur: 31 },
  { flight: "FD 317", time: "14:05", from: "SIN", gate: "B3", name: "[Client name]", role: "[Role · Company]", text: "A third passenger note goes here, the same way: their words, their voice, read along live.", dur: 27 },
];

const BARS = Array.from({ length: 54 }, (_, i) => Math.round((0.22 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 0.78) * 1000) / 1000);
const TAGS = ["CMB → LON", "CMB → DXB", "CMB → SIN", "CMB → SYD", "CMB → NYC", "CMB → TYO", "CMB → NBO", "CMB → BER"];

/** One character on a split-flap tile. */
function Flap({ text, dark = false }: { text: string; dark?: boolean }) {
  return (
    <span className="inline-flex gap-[2px]" aria-hidden>
      {text.split("").map((c, i) => (
        <span
          key={i}
          className={`relative grid h-[22px] w-[15px] place-items-center rounded-[3px] font-mono text-[12px] leading-none sm:h-[24px] sm:w-[16px] ${
            dark ? "bg-white/10 text-paper" : "bg-[#f1ede7] text-ink"
          }`}
        >
          {c === " " ? " " : c}
          <span className={`absolute inset-x-0 top-1/2 h-px ${dark ? "bg-black/40" : "bg-white"}`} />
        </span>
      ))}
    </span>
  );
}

export default function Testimonials() {
  const [ch, setCh] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const note = notes[ch];
  const words = note.text.split(" ");
  const progress = t / note.dur;
  const raf = useRef(0);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = (now: number) => {
      setT((v) => {
        const nv = v + (now - last) / 1000;
        if (nv >= note.dur) {
          setPlaying(false);
          return note.dur;
        }
        return nv;
      });
      last = now;
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, note.dur]);

  const switchTo = (i: number) => {
    setCh(i);
    setT(0);
    setPlaying(false);
  };
  const fmt = (s: number) => `0:${String(Math.floor(s)).padStart(2, "0")}`;
  const lit = Math.floor(progress * words.length * 1.15);

  return (
    <section id="stories" className="flex min-h-[100svh] flex-col justify-center py-20 sm:py-24 lg:pb-12 lg:pt-[100px]">
      <SectionHead
        className="wrap"
        index="06"
        label="Flight experiences"
        meta={`Arrivals hall · ${String(notes.length).padStart(2, "0")} passengers landed`}
        title={
          <>
            Good journeys are <span className="accent">remembered.</span>
          </>
        }
        hint={
          <>
            <Plane className="size-[13px] rotate-[135deg] text-orange" />
            Pick a passenger, then press play
          </>
        }
      >
        Every good journey is built on trust. These are the people who flew with us, telling you how the flight went in
        their own words.
      </SectionHead>

      <div className="wrap mt-8">
        <div className="overflow-hidden rounded-[24px] border border-line bg-[#fbfaf7]">
          {/* overhead wayfinding signs */}
          <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper px-4 py-3 sm:px-6">
            <span className="flex items-center gap-2 rounded-md bg-ink px-3 py-1.5 font-mono text-[11px] tracking-[0.16em] text-paper">
              <Plane className="size-[13px] rotate-[135deg] text-orange" />
              ARRIVALS
            </span>
            <span className="rounded-md border border-line px-3 py-1.5 font-mono text-[11px] tracking-[0.16em] text-ink">
              GATES B1–B3 · PASSENGER NOTES
            </span>
            <span className="ml-auto hidden items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-muted sm:flex">
              <span className={`size-[7px] rounded-full ${playing ? "bg-orange motion-safe:animate-pulse" : "bg-[#22a55b]"}`} />
              {playing ? `NOW ANNOUNCING · GATE ${note.gate}` : "TERMINAL OPEN"}
            </span>
          </div>

          <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            {/* arrivals board */}
            <div className="border-b border-line p-4 sm:p-6 lg:border-b-0 lg:border-r">
              <div className="grid grid-cols-[4.6rem_minmax(0,1fr)_auto] sm:grid-cols-[3.2rem_4.4rem_minmax(0,1fr)_auto] gap-3 px-3 pb-3 font-mono text-[10px] tracking-[0.16em] text-muted">
                <span className="hidden sm:block">TIME</span>
                <span>FLIGHT</span>
                <span>PASSENGER</span>
                <span>STATUS</span>
              </div>
              <ul className="space-y-1.5" role="listbox" aria-label="Passengers">
                {notes.map((n, i) => {
                  const on = i === ch;
                  return (
                    <li key={n.flight}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={on}
                        onClick={() => switchTo(i)}
                        className={`grid w-full grid-cols-[4.6rem_minmax(0,1fr)_auto] sm:grid-cols-[3.2rem_4.4rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors duration-300 ${
                          on ? "bg-ink text-paper" : "bg-paper text-ink hover:bg-[#f4f1ec]"
                        }`}
                      >
                        <span className="hidden font-mono text-[12.5px] tabular-nums sm:block">{n.time}</span>
                        <Flap text={n.flight.replace(" ", "")} dark={on} />
                        <span className="min-w-0">
                          <span className="block truncate text-[14.5px] font-medium">{n.name}</span>
                          <span className={`block truncate font-mono text-[10px] tracking-[0.12em] ${on ? "text-paper/60" : "text-muted"}`}>
                            FROM {n.from} · GATE {n.gate}
                          </span>
                        </span>
                        <span
                          className={`rounded-full px-2 py-[3px] font-mono text-[10px] tracking-[0.12em] ${
                            on && playing ? "bg-orange text-paper" : on ? "bg-white/15 text-paper" : "bg-[#e8f5ec] text-[#15803d]"
                          }`}
                        >
                          {on && playing ? "ON PA" : "LANDED"}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 px-3 font-mono text-[10.5px] leading-[1.6] tracking-[0.12em] text-muted">
                SELECT A PASSENGER · THEN PLAY THE ANNOUNCEMENT
              </p>
            </div>

            {/* gate display: the PA announcement */}
            <div className="flex flex-col p-5 sm:p-8">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-[46px] place-items-center rounded-full border border-line bg-paper font-mono text-[12px] text-muted">CN</span>
                  <div>
                    <p className="text-[16px] font-medium leading-tight">{note.name}</p>
                    <p className="font-mono text-[10.5px] tracking-[0.14em] text-muted">{note.role.toUpperCase()}</p>
                  </div>
                </div>
                <span className="hidden rounded-lg border border-line bg-paper px-3 py-2 text-right font-mono text-[10px] leading-[1.4] tracking-[0.14em] text-muted sm:block">
                  GATE <b className="block font-display text-[22px] font-medium tracking-normal text-ink">{note.gate}</b>
                </span>
              </div>

              <blockquote className="mt-6 flex-1 text-[21px] leading-[1.35] tracking-[-0.015em] text-ink sm:text-[27px]" aria-live="off">
                &ldquo;
                {words.map((w, i) => (
                  <span key={i} className={`transition-colors duration-300 ${t === 0 || i < lit ? "text-ink" : "text-ink/25"}`}>
                    {w}{" "}
                  </span>
                ))}
                &rdquo;
              </blockquote>

              <div className="mt-6 rounded-2xl border border-line bg-paper p-3 sm:p-4">
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (t >= note.dur) setT(0);
                      setPlaying((p) => !p);
                    }}
                    aria-label={playing ? "Pause announcement" : "Play announcement"}
                    className="grid size-[52px] shrink-0 place-items-center rounded-full bg-ink text-paper transition-transform hover:scale-[1.04] sm:size-[58px]"
                  >
                    {playing ? (
                      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
                        <path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" />
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
                        <path d="M8 5v14l11-7z" fill="currentColor" />
                      </svg>
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex h-[44px] items-center gap-[3px]" aria-hidden>
                      {BARS.map((h, i) => (
                        <span
                          key={i}
                          className={`flex-1 rounded-full transition-colors duration-200 ${i / BARS.length < progress ? "bg-orange" : "bg-[#e7e2db]"}`}
                          style={{ height: `${h * 100}%` }}
                        />
                      ))}
                    </div>
                    <div className="mt-1.5 flex justify-between font-mono text-[10.5px] tracking-[0.1em] text-muted">
                      <span>
                        PA · {note.flight} · {fmt(t)}
                      </span>
                      <span>{fmt(note.dur)}</span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-4 font-mono text-[10px] leading-[1.6] tracking-[0.14em] text-muted">
                LIVE TRANSCRIPT · PLACEHOLDER UNTIL REAL VOICE NOTES ARE ADDED
              </p>
            </div>
          </div>

          {/* baggage belt: luggage tags for every route, rolling past */}
          <div className="relative overflow-hidden border-t border-line bg-paper py-3" aria-hidden>
            <div className="flex w-max motion-safe:animate-marquee" style={{ animationDuration: "48s" }}>
              {[0, 1].map((k) => (
                <div key={k} className="flex shrink-0 gap-3 pr-3">
                  {[...TAGS, ...TAGS].map((tag, i) => (
                    <span
                      key={i}
                      className="relative flex items-center gap-2 rounded-[6px] border border-line bg-[#fbfaf7] py-1.5 pl-5 pr-3 font-mono text-[10.5px] tracking-[0.14em] text-ink"
                    >
                      <span className="absolute left-2 top-1/2 size-[5px] -translate-y-1/2 rounded-full border border-[#c9c2b8]" />
                      {tag}
                      <span className="text-orange">FD</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-paper to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-paper to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}

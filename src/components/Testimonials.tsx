"use client";

import { useEffect, useRef, useState } from "react";
import { Eyebrow, Heading } from "./ui";

/* Placeholder passenger notes until real voice notes are recorded. */
const notes = [
  { ch: "CH 01", freq: "101.1", name: "[Client name]", role: "[Role · Company]", text: "Their voice note plays here with a light radio filter. Each word lights up as it is spoken, so visitors can read along in the client's own words.", dur: 42 },
  { ch: "CH 02", freq: "102.4", name: "[Client name]", role: "[Role · Company]", text: "A second passenger note goes here. Swap in the real recording and transcript once the client sends it.", dur: 31 },
  { ch: "CH 03", freq: "104.7", name: "[Client name]", role: "[Role · Company]", text: "A third passenger note goes here, the same way: their words, their voice, read along live.", dur: 27 },
];

const BARS = Array.from({ length: 46 }, (_, i) => Math.round((0.25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 0.75) * 1000) / 1000);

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
    <section id="stories" className="py-20 sm:py-28 lg:py-[120px]">
      <div className="wrap text-center">
        <Eyebrow label="Flight experiences" className="justify-center" />
        <Heading pre={<>Good journeys <br />are </>} accent="remembered." className="mt-4 text-[clamp(44px,5.6vw,72px)]" />
        <p className="lede mx-auto mt-5 max-w-[543px]">
          Every project is a collaboration, and every successful journey is built on trust. Here&apos;s what our passengers
          have to say about their experience flying with Flyndev.
        </p>
      </div>

      <div className="wrap mt-12">
        <div className="grid overflow-hidden rounded-[24px] bg-[radial-gradient(ellipse_at_0%_0%,#3a2318_0%,#151413_55%)] text-paper lg:grid-cols-2">
          <div className="p-6 sm:p-10 lg:border-r lg:border-white/10">
            <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.16em] text-white/60">
              <span>FD RADIO · PASSENGER NOTES</span>
              <span className="flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5">
                <span className={`size-[6px] rounded-full ${playing ? "bg-orange" : "bg-white/40"}`} />
                {playing ? "ON AIR" : "STANDBY"}
              </span>
            </div>
            <p className="mt-12 font-mono text-[13px] tracking-[0.12em] text-white/70">
              {note.freq} MHz · {note.ch}
            </p>
            <div className="relative mt-4 h-10 border-b border-white/20" aria-hidden>
              <div className="absolute inset-0 flex justify-between">
                {Array.from({ length: 48 }).map((_, i) => (
                  <span key={i} className="w-px bg-white/20" style={{ height: i % 4 ? "70%" : "100%", marginTop: "auto" }} />
                ))}
              </div>
              <span className="absolute bottom-0 top-0 w-[2px] bg-orange transition-all duration-500" style={{ left: `${12 + ch * 34}%` }} />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {notes.map((n, i) => (
                <button
                  key={n.ch}
                  type="button"
                  onClick={() => switchTo(i)}
                  className={`rounded-xl py-3 font-mono text-[12px] tracking-[0.14em] transition ${i === ch ? "bg-orange text-paper" : "border border-white/15 text-white/80 hover:border-white/40"}`}
                >
                  {n.ch}
                </button>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-4">
              <button
                type="button"
                onClick={() => {
                  if (t >= note.dur) setT(0);
                  setPlaying((p) => !p);
                }}
                aria-label={playing ? "Pause" : "Play"}
                className="grid size-[60px] shrink-0 place-items-center rounded-full bg-[#f2efea] text-ink sm:size-[72px]"
              >
                {playing ? (
                  <svg viewBox="0 0 24 24" className="size-6" aria-hidden><path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" className="size-6" aria-hidden><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
                )}
              </button>
              <div className="flex h-[70px] flex-1 items-center gap-[3px]" aria-hidden>
                {BARS.map((h, i) => (
                  <span
                    key={i}
                    className={`flex-1 rounded-full transition-colors ${i / BARS.length < progress ? "bg-orange" : "bg-white/25"}`}
                    style={{ height: `${h * 100}%`, transform: playing && Math.abs(i / BARS.length - progress) < 0.05 ? "scaleY(1.15)" : undefined }}
                  />
                ))}
              </div>
            </div>
            <div className="mt-3 flex justify-between font-mono text-[11px] text-white/60">
              <span>{fmt(t)}</span>
              <span>{fmt(note.dur)}</span>
            </div>
          </div>

          <div className="flex flex-col p-6 sm:p-10">
            <div className="flex items-center gap-4">
              <span className="grid size-[54px] place-items-center rounded-full bg-white/10 font-mono text-[13px] text-white/70">CN</span>
              <div>
                <p className="text-[17px] font-medium">{note.name}</p>
                <p className="font-mono text-[11px] tracking-[0.14em] text-white/50">{note.role.toUpperCase()}</p>
              </div>
            </div>
            <blockquote className="mt-8 flex-1 text-[22px] leading-[1.3] tracking-[-0.015em] sm:text-[30px]">
              &ldquo;
              {words.map((w, i) => (
                <span key={i} className={`transition-colors duration-300 ${t === 0 || i < lit ? "text-paper" : "text-white/30"}`}>
                  {w}{" "}
                </span>
              ))}
              &rdquo;
            </blockquote>
            <p className="mt-8 font-mono text-[10.5px] leading-[1.6] tracking-[0.14em] text-white/45">
              LIVE TRANSCRIPT · PLACEHOLDER UNTIL REAL VOICE NOTES ARE ADDED
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

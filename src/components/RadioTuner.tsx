"use client";

import { useEffect, useRef } from "react";

const MIN = 118;
const MAX = 136;
const LABELS = [118, 120, 122, 124, 126, 128, 130, 132, 134, 136];

/**
 * The dial of an old tower radio: segmented frequency bars over an airband scale. The bars murmur while
 * the radio is idle and jump around the tuned frequency while a note is playing; the orange needle
 * slides to the chosen passenger's frequency. Drawn on one small canvas, only while it is on screen.
 * Decorative. With reduced motion it draws one still frame per change.
 */
export default function RadioTuner({ freq, playing }: { freq: number; playing: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const want = useRef({ freq, playing });
  const redraw = useRef<() => void>(() => {});
  useEffect(() => {
    want.current = { freq, playing };
    redraw.current();
  }, [freq, playing]);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = false;
    // the needle sweeps in from the bottom of the band to its station the first time the dial is seen
    let at = reduce ? want.current.freq : MIN;
    let power = 0.3;
    let lastDraw = 0;
    let levels: number[] = [];

    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      w = cv.clientWidth;
      h = cv.clientHeight;
      cv.width = Math.round(w * d);
      cv.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };

    const draw = (now: number) => {
      const t = now / 1000;
      const step = 9; // bar pitch
      const n = Math.max(1, Math.floor(w / step));
      const segs = Math.floor(h / 5);
      const nx = ((at - MIN) / (MAX - MIN)) * w;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < n; i++) {
        const x = i * step + (w - n * step) / 2 + 1.5;
        const near = Math.exp(-(((x - nx) / (w * 0.13 + 30)) ** 2));
        const noise = Math.abs(Math.sin(i * 1.9 + t * 5.1) * Math.sin(i * 0.63 - t * 3.3) + 0.35 * Math.sin(i * 4.7 + t * 9));
        const goal = Math.min(1, (0.1 + noise * 0.28) * (0.5 + power * 0.6) + near * power * (0.35 + noise * 0.75));
        const prev = levels[i] ?? goal;
        // quick up, slow down, like a real level meter
        levels[i] = reduce ? goal : prev + (goal - prev) * (goal > prev ? 0.5 : 0.14);
        const on = Math.max(1, Math.round(levels[i] * segs));
        for (let k = 0; k < segs; k++) {
          ctx.fillStyle = k < on ? (near > 0.45 ? "#f4511e" : "#8b9296") : "#eef0f1";
          ctx.fillRect(x, h - (k + 1) * 5 + 2, step - 3, 3);
        }
      }
      ctx.fillStyle = "#c2410c";
      ctx.fillRect(Math.round(nx) - 1, 0, 2, h);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (now - lastDraw > 32) {
        lastDraw = now;
        at += (want.current.freq - at) * 0.09;
        power += ((want.current.playing ? 1 : 0.3) - power) * 0.08;
        draw(now);
      }
      raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (reduce) {
        at = want.current.freq;
        power = want.current.playing ? 1 : 0.3;
        draw(1000);
      } else if (!raf) raf = requestAnimationFrame(frame);
    };
    redraw.current = kick;

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(cv);
    const ro = new ResizeObserver(() => {
      size();
      levels = [];
      draw(performance.now());
    });
    ro.observe(cv);
    document.addEventListener("visibilitychange", kick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", kick);
    };
  }, []);

  return (
    <div className="border-t border-line bg-paper px-5 pb-2.5 pt-3 sm:px-8" aria-hidden>
      <canvas ref={ref} className="block h-[40px] w-full" />
      <div className="relative mt-1.5 flex justify-between border-t border-line-strong pt-1 font-mono text-[10.5px] leading-none text-muted">
        {LABELS.map((l, i) => (
          <span key={l} className={i % 2 && i !== LABELS.length - 1 ? "max-sm:hidden" : undefined}>
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

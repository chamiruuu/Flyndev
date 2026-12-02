"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "@/lib/site";
import { MOCK } from "./mocks";
import s from "./BoardingPassStack.module.css";

/** Deterministic barcode from flight number + name (same hash and bar widths as the reference). */
function barcodeBars(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  let x = 0;
  const bars: { x: number; w: number }[] = [];
  for (let k = 0; k < 46; k++) {
    h = (h * 1103515245 + 12345) >>> 0; // float maths on purpose: identical bars to the reference
    const w = 1 + ((h >>> 16) % 3);
    const gap = 1 + ((h >>> 8) % 2);
    bars.push({ x, w });
    x += w + gap;
  }
  return { bars, width: x };
}

function Barcode({ seed }: { seed: string }) {
  const { bars, width } = useMemo(() => barcodeBars(seed), [seed]);
  return (
    <svg className={s.barcode} viewBox={`0 0 ${width} 34`} preserveAspectRatio="none" aria-hidden="true">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={0} width={b.w} height={34} fill="#141414" />
      ))}
    </svg>
  );
}

const PLANE = "M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z";
const DOT: Record<Project["cls"], string> = { air: s.dotAir, land: s.dotLand, pre: s.dotPre };
const pad2 = (n: number) => String(n).padStart(2, "0");
const SAMPLE_NOTE = (
  <>
    <b>Sample flight</b> · demo content, replace before launch.
  </>
);

export default function BoardingPassStack({ projects }: { projects: Project[] }) {
  const N = projects.length;
  const [active, setActive] = useState(0);
  const [torn, setTorn] = useState<number | null>(null);
  const tearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduce = useRef(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  const select = useCallback(
    (i: number) => {
      if (tearTimer.current) clearTimeout(tearTimer.current);
      setTorn(null);
      setActive(((i % N) + N) % N);
    },
    [N],
  );

  // ArrowLeft / ArrowRight move the stack, as in the reference. Other widgets that use arrow keys
  // (the route map) call preventDefault, and form fields are left alone.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const t = e.target;
      if (t instanceof Element && (t.closest("input, textarea, select, [contenteditable]") || t.closest("[data-own-arrows]"))) return;
      if (e.key === "ArrowRight") setActive((a) => (a + 1) % N);
      else if (e.key === "ArrowLeft") setActive((a) => (a - 1 + N) % N);
      else return;
      if (tearTimer.current) clearTimeout(tearTimer.current);
      setTorn(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [N]);

  useEffect(() => () => {
    if (tearTimer.current) clearTimeout(tearTimer.current);
  }, []);

  const tear = (i: number, href: string) => {
    if (torn === i) return;
    setTorn(i);
    tearTimer.current = setTimeout(
      () => {
        setTorn(null);
        // In production this opens the project page; the tear plays first.
        if (href && !href.startsWith("#")) window.location.href = href;
      },
      reduce.current ? 1200 : 1700,
    );
  };

  const onTilt = (e: React.PointerEvent<HTMLDivElement>, front: boolean) => {
    if (reduce.current || !front || e.pointerType === "touch") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const paper = el.firstElementChild as HTMLElement | null;
    paper?.style.setProperty("--ry", `${(x * 4).toFixed(2)}deg`);
    paper?.style.setProperty("--rx", `${(-y * 3).toFixed(2)}deg`);
  };
  const resetTilt = (e: React.PointerEvent<HTMLDivElement>) => {
    const paper = e.currentTarget.firstElementChild as HTMLElement | null;
    paper?.style.setProperty("--rx", "0deg");
    paper?.style.setProperty("--ry", "0deg");
  };

  const note =
    torn !== null ? (
      <>
        Stub torn · <b>{projects[torn].name}</b> flight log opens here.
      </>
    ) : projects[active].sample ? (
      SAMPLE_NOTE
    ) : null;

  return (
    <div className={s.stage}>
      <div
        className={s.stack}
        role="group"
        aria-label="Selected projects"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 50) select(active + (dx < 0 ? 1 : -1));
        }}
      >
        {projects.map((p, i) => {
          const k = (i - active + N) % N;
          const front = k === 0;
          return (
            <div
              key={p.no}
              className={`${s.pass} ${front ? s.front : ""} ${torn === i ? s.tear : ""}`}
              style={{ "--k": k, "--s": i % 2 ? -1 : 1, zIndex: N - k } as React.CSSProperties}
              role={front ? undefined : "button"}
              tabIndex={front ? undefined : 0}
              aria-label={front ? undefined : `Show ${p.name}`}
              onClick={() => {
                if (!front) select(i);
              }}
              onKeyDown={(e) => {
                if (!front && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  select(i);
                }
              }}
              onPointerMove={(e) => onTilt(e, front)}
              onPointerLeave={resetTilt}
            >
              <div className={s.paper}>
                <div className={s.band}>
                  <div className={s.bandL}>
                    <span>FLYNDEV · BOARDING PASS</span>
                    <span>
                      {p.no} · {p.name}
                    </span>
                  </div>
                  <div className={s.bandR}>
                    {p.sample && <span className={s.chip}>SAMPLE</span>}
                    <span>{p.svc}</span>
                  </div>
                </div>
                <div className={s.main}>
                  <div className={s.info}>
                    <div className={s.route}>
                      <div className={s.air}>
                        <b>CMB</b>
                        <span>COLOMBO</span>
                      </div>
                      <div className={s.fly}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d={PLANE} />
                        </svg>
                      </div>
                      <div className={s.air}>
                        <b>{p.to}</b>
                        <span>{p.toL}</span>
                      </div>
                    </div>
                    <div className={s.routeline}>{p.route}</div>
                    <div className={s.fields}>
                      <div>
                        <span>FLIGHT</span>
                        <b>{p.no}</b>
                      </div>
                      <div>
                        <span>GATE</span>
                        <b>{p.gate}</b>
                      </div>
                      <div>
                        <span>SEAT</span>
                        <b>{i + 1}A</b>
                      </div>
                      <div>
                        <span>STATUS</span>
                        <b>
                          <i className={`${s.dot} ${DOT[p.cls]}`} />
                          {p.st}
                        </b>
                      </div>
                    </div>
                    <p className={s.brief}>{p.brief}</p>
                    <ul className={s.cargo}>
                      {p.cargo.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                  <div className={s.stubcol}>
                    <div className={s.shot} aria-hidden="true" dangerouslySetInnerHTML={{ __html: MOCK[p.mock] }} />
                    <Barcode seed={p.no + p.name} />
                    <a
                      className={`${s.open} cursor-target`}
                      href={p.href}
                      tabIndex={front ? 0 : -1}
                      onClick={(e) => {
                        e.preventDefault();
                        if (front) tear(i, p.href);
                      }}
                    >
                      <span>VIEW FLIGHT LOG</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className={s.ctl}>
        <button type="button" className={`${s.arrow} cursor-target`} aria-label="Previous project" onClick={() => select(active - 1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3L5 8l5 5" />
          </svg>
        </button>
        <div className={s.dots}>
          {projects.map((p, i) => (
            <button
              key={p.no}
              type="button"
              aria-label={`Show ${p.name}`}
              aria-current={i === active ? "true" : "false"}
              onClick={() => select(i)}
            />
          ))}
        </div>
        <span>
          <b>{pad2(active + 1)}</b> / {pad2(N)}
        </span>
        <button type="button" className={`${s.arrow} cursor-target`} aria-label="Next project" onClick={() => select(active + 1)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M6 3l5 5-5 5" />
          </svg>
        </button>
      </div>
      <p className={s.note} aria-live="polite">
        {note}
      </p>
    </div>
  );
}

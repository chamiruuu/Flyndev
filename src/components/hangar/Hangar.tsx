"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { hangar, type HangarCard } from "@/lib/site";
import { SectionLabel } from "../ui";
import s from "./Hangar.module.css";

type Stage = "pre" | "play" | "final";
const N = hangar.features.length;
const pad = (n: number) => String(n).padStart(2, "0");
const SPRING = { type: "spring", stiffness: 260, damping: 26 } as const;
const EASE = [0.2, 0.8, 0.2, 1] as const;
const PLANE_D = "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z";

/* Per card: slot class, base rotation, badge side, parallax rate, and how long its one-shot animation runs. */
const CARD: Record<HangarCard, { slot: string; rot: number; side: "L" | "R"; rate: number; ms: number }> = {
  progress: { slot: s.p01, rot: -1.5, side: "L", rate: 0.5, ms: 1000 },
  approval: { slot: s.p02, rot: 2.5, side: "L", rate: 0.9, ms: 0 },
  file: { slot: s.p03, rot: 3, side: "R", rate: 1, ms: 1500 },
  update: { slot: s.p04, rot: 0, side: "R", rate: 0.7, ms: hangar.update.length * 30 + 700 },
  invoice: { slot: s.p05, rot: -4, side: "R", rate: 0.8, ms: 700 },
};

/* ---------- the five cards ---------- */

function ProgressCard({ stage }: { stage: Stage }) {
  const at = stage === "pre" ? 1 / 6 : 0.5; // PLN → BLD
  const codes = ["BRF", "PLN", "DSN", "BLD", "TST", "LNC", "CRZ"];
  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className={s.hSmall}>FD-118 · Harbor Coffee</div>
          <div className="mt-1 text-[20px] font-medium tracking-[-0.03em]">Online store</div>
        </div>
        <span className={s.status}>
          <i />
          BUILD
        </span>
      </div>
      <div className={s.track}>
        <span className={s.trackLine} />
        <motion.span
          className={s.trackFill}
          initial={false}
          animate={{ scaleX: at / 0.5 }}
          transition={{ duration: stage === "play" ? 0.9 : 0, ease: EASE }}
        />
        {codes.map((c, i) =>
          i === 3 ? null : (
            <span key={c} className={`${s.stop} ${i / 6 <= at - 0.01 ? s.stopDone : s.stopTodo}`} style={{ left: `${(i / 6) * 100}%` }} />
          ),
        )}
        <span className={s.railClip}>
          <motion.span
            className={s.planeRail}
            initial={false}
            animate={{ x: `${at * 100}%` }}
            transition={{ duration: stage === "play" ? 0.9 : 0, ease: EASE }}
          >
            <span className={s.planeDot}>
              <svg viewBox="0 0 24 24" className="size-[15px] rotate-90" fill="#fff" aria-hidden="true">
                <path d={PLANE_D} />
              </svg>
            </span>
          </motion.span>
        </span>
      </div>
      <div className={s.codes}>
        {codes.map((c) => (
          <span key={c} style={c === "BLD" ? { color: "var(--accent-text)" } : undefined}>
            {c}
          </span>
        ))}
      </div>
    </>
  );
}

function ApprovalCard() {
  const [approvedAt, setApprovedAt] = useState<string | null>(null);
  const [comment, setComment] = useState<"closed" | "open" | "sent">("closed");
  const approve = () => {
    const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setApprovedAt(`TODAY, ${t}`);
  };
  return (
    <>
      <div aria-hidden="true">
        <div className={s.hSmall}>Needs your OK</div>
        <div className={`${s.hTitle} mt-1`}>Product page · v3</div>
      </div>
      {approvedAt ? (
        <p className={s.okLine} role="status">
          <svg viewBox="0 0 16 16" className="size-[14px]" fill="none" aria-hidden="true">
            <motion.path
              d="M3 8.5l3.2 3.2L13 4.8"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, ease: EASE }}
            />
          </svg>
          APPROVED · {approvedAt}
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={`${s.mini} ${s.miniDark} cursor-target`}
            data-cursor-label="Approve"
            onClick={(e) => (e.stopPropagation(), approve())}
          >
            Approve
          </button>
          <button
            type="button"
            className={`${s.mini} ${s.miniLine} cursor-target`}
            aria-expanded={comment !== "closed"}
            onClick={(e) => {
              e.stopPropagation();
              setComment((c) => (c === "closed" ? "open" : c));
            }}
          >
            {comment === "sent" ? "Comment sent ✓" : "Comment"}
          </button>
        </div>
      )}
      {comment === "open" && !approvedAt && (
        <div className="flex flex-col gap-2" onClick={(e) => e.stopPropagation()}>
          <label className="sr-only" htmlFor="hangar-note">
            Comment on Product page v3
          </label>
          <textarea id="hangar-note" className={s.note} rows={2} defaultValue={hangar.comment} />
          <button type="button" className={`${s.mini} ${s.miniDark} self-start cursor-target`} onClick={() => setComment("sent")}>
            Send
          </button>
        </div>
      )}
    </>
  );
}

function FileCard({ stage }: { stage: Stage }) {
  const uploaded = stage === "final";
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-[30px] shrink-0 place-items-center rounded-[8px] bg-[#eef0f1]">
        <svg viewBox="0 0 24 24" className="size-[16px]" fill="none" stroke="#141414" strokeWidth="1.8" aria-hidden="true">
          <path d="M6 3h8l4 4v14H6z" strokeLinejoin="round" />
          <path d="M14 3v4h4" strokeLinejoin="round" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-medium">brand-photos.zip</div>
        {stage === "play" ? (
          <div className="mt-[6px] flex items-center gap-2">
            <div className={`${s.bar} flex-1`}>
              <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.2, ease: "linear" }} />
            </div>
          </div>
        ) : (
          <div className={s.hSmall} style={{ color: uploaded ? "var(--ok)" : undefined }}>
            {uploaded ? "Uploaded ✓" : "Waiting"}
          </div>
        )}
      </div>
    </div>
  );
}

function UpdateCard({ stage }: { stage: Stage }) {
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (stage !== "play") return;
    const id = setInterval(() => setTyped((n) => (n >= hangar.update.length ? n : n + 1)), 30);
    return () => clearInterval(id);
  }, [stage]);
  const text = stage === "final" ? hangar.update : stage === "play" ? hangar.update.slice(0, typed) : "";
  return (
    <>
      <span className="grid size-[28px] shrink-0 place-items-center rounded-full bg-[#141414] text-label font-medium text-white">F</span>
      <span className="min-w-0 flex-1 truncate text-[12.5px]">
        {text}
        {stage === "play" && typed < hangar.update.length && (
          <span className="ml-px inline-block h-[12px] w-px translate-y-[2px] bg-[#141414]" />
        )}
      </span>
      {stage === "final" && <span className="shrink-0 font-mono text-micro text-[#15803D]">READ ✓</span>}
    </>
  );
}

function InvoiceCard({ stage }: { stage: Stage }) {
  return (
    <>
      <div className={s.hSmall} style={{ color: "#9ba1a5" }}>
        INV-0042
      </div>
      <div className={s.hTitle}>Milestone 2 of 3</div>
      <motion.span
        className={s.stamp}
        initial={false}
        animate={stage === "pre" ? { opacity: 0, scale: 1.4, rotate: -14 } : { opacity: 1, scale: 1, rotate: -6 }}
        transition={stage === "play" ? { type: "spring", stiffness: 420, damping: 16 } : { duration: 0 }}
      >
        PAID
      </motion.span>
    </>
  );
}

/* ---------- section ---------- */

export default function Hangar() {
  const sectionRef = useRef<HTMLElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const programmaticSwipe = useRef(false);

  const [env, setEnv] = useState({ armed: false, phone: false, reduce: false });
  const [hover, setHover] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const [tour, setTour] = useState<number | null>(null);
  const [touched, setTouched] = useState(false);
  const [stages, setStages] = useState<Stage[]>(() => Array(N).fill("final"));
  const active = hover ?? pinned ?? tour;

  // Client-only facts: phone layout, reduced motion. Cards start in their final state until armed,
  // so JavaScript-off and reduced-motion visitors see everything finished.
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 700px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sync = () =>
      setEnv((e) => {
        const armed = e.armed || !reduce;
        if (armed && !e.armed) setStages(Array(N).fill("pre"));
        return { armed, phone: phone.matches, reduce };
      });
    sync();
    phone.addEventListener("change", sync);
    return () => phone.removeEventListener("change", sync);
  }, []);

  /** Make feature i active; its card plays its one-shot animation the first time. */
  const play = useCallback((i: number) => {
    setStages((st) => {
      if (st[i] !== "pre") return st;
      const next = st.slice();
      next[i] = "play";
      const ms = CARD[hangar.features[i].card].ms;
      setTimeout(() => setStages((cur) => cur.map((x, k) => (k === i ? "final" : x))), ms);
      return next;
    });
  }, []);

  const interact = useCallback(() => {
    if (!touched) setTouched(true);
    setTour(null);
  }, [touched]);

  // The doors: open in the server HTML, so nothing is hidden without JavaScript or with reduced motion.
  // Otherwise they close while the hangar is still off-screen and roll open as it arrives; once it has gone fully off
  // screen they close again, so the doors open on every visit (owner, 2026-12-16).
  const stageRef = useRef<HTMLDivElement>(null);
  const [doors, setDoors] = useState<"static" | "closed" | "open">("static");
  const [toured, setToured] = useState(false); // the tour waits until the cards are out
  useEffect(() => {
    const el = stageRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    let first = true;
    const io = new IntersectionObserver(
      ([e]) => {
        if (first) {
          first = false;
          setDoors("closed");
        }
        if (!e.isIntersecting) {
          clearTimeout(t);
          setDoors("closed");
          return;
        }
        if (e.intersectionRatio < 0.45) return;
        clearTimeout(t);
        t = setTimeout(() => setDoors("open"), 250);
        setTimeout(() => setToured(true), 2300);
      },
      { threshold: [0, 0.45] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(t);
    };
  }, []);

  // Auto-tour: ≥60% in view, no interaction yet, tab visible. Off with reduced motion.
  useEffect(() => {
    if (touched || env.reduce || !env.armed || !toured) return;
    const el = sectionRef.current;
    if (!el) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const startTour = () => {
      clearInterval(id);
      if (document.hidden) return;
      setTour((t) => {
        const first = t ?? 0;
        play(first);
        return first;
      });
      id = setInterval(() => {
        if (document.hidden) return;
        setTour((t) => {
          const n = ((t ?? -1) + 1) % N;
          play(n);
          return n;
        });
      }, 3500);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.6) startTour();
        else clearInterval(id);
      },
      { threshold: [0, 0.6] },
    );
    io.observe(el);
    const onVis = () => (document.hidden ? clearInterval(id) : startTour());
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [touched, env.reduce, env.armed, toured, play]);

  /* Parallax: cards drift apart in depth as the section passes (±24px), the arch least. Desktop only. */
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });
  const depth = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const still = env.phone || env.reduce;

  /* The pointer tilt from the prompt's Part B is removed: tilting the 3D layer moved every card's hit
     area under the pointer, which made hover flicker between overlapping cards. */

  /* Phones: swiping the card row changes the active feature; tapping a feature swipes to its card. */
  const swipeTo = (i: number) => {
    const layer = layerRef.current;
    const slot = slotRefs.current[i];
    if (!layer || !slot) return;
    programmaticSwipe.current = true;
    layer.scrollTo({ left: slot.offsetLeft - (layer.clientWidth - slot.clientWidth) / 2, behavior: env.reduce ? "instant" : "smooth" });
    setTimeout(() => (programmaticSwipe.current = false), 600);
  };
  // On phones the auto-tour swipes the row too, so the visible card always matches the lit dot.
  useEffect(() => {
    if (!env.phone || tour === null || touched) return;
    const layer = layerRef.current;
    const slot = slotRefs.current[tour];
    if (!layer || !slot) return;
    programmaticSwipe.current = true;
    layer.scrollTo({ left: slot.offsetLeft - (layer.clientWidth - slot.clientWidth) / 2, behavior: "smooth" });
    const t = setTimeout(() => (programmaticSwipe.current = false), 600);
    return () => clearTimeout(t);
  }, [env.phone, tour, touched]);

  useEffect(() => {
    if (!env.phone) return;
    const layer = layerRef.current;
    if (!layer) return;
    let t: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (programmaticSwipe.current) return;
      clearTimeout(t);
      t = setTimeout(() => {
        const mid = layer.scrollLeft + layer.clientWidth / 2;
        let best = 0;
        slotRefs.current.forEach((el, i) => {
          if (!el) return;
          const c = el.offsetLeft + el.clientWidth / 2;
          const bc = slotRefs.current[best]!.offsetLeft + slotRefs.current[best]!.clientWidth / 2;
          if (Math.abs(c - mid) < Math.abs(bc - mid)) best = i;
        });
        setTouched(true);
        setTour(null);
        setPinned(best);
        play(best);
      }, 90);
    };
    layer.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      layer.removeEventListener("scroll", onScroll);
      clearTimeout(t);
    };
  }, [env.phone, play]);

  /* Hover intent: a row lights only after the pointer rests on it for a moment, so sweeping the
     pointer across the list doesn't flick every card forward on the way. */
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverRow = (i: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      interact();
      setHover(i);
      play(i);
    }, 70);
  };
  /* Cards overlap, so leaving one usually means entering the next. The clear waits a beat and is
     cancelled by that next enter, so the stack never drops back to "nothing hovered" in between. */
  const hoverCard = (i: number) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => {
      interact();
      setHover(i);
      play(i);
    }, 40);
  };
  const leaveCard = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHover(null), 140);
  };
  useEffect(
    () => () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    },
    [],
  );

  const pick = (i: number, from: "row" | "card") => {
    interact();
    setPinned(i);
    play(i);
    if (from === "row" && env.phone) swipeTo(i);
    if (from === "card") rowRefs.current[i]?.scrollIntoView({ block: "nearest", behavior: env.reduce ? "instant" : "smooth" });
  };

  /* Phones: the scene is laid out at 520px and scaled to the real column width (see .fit in the CSS). */
  const fitRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = fitRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--s", String(Math.min(1, el.clientWidth / 520))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stageOf = (i: number): Stage => (env.armed ? stages[i] : "final");

  return (
    <section id="hangar" ref={sectionRef} className={`${s.root} section`}>
      <div className={`wrap ${s.grid}`}>
        {/* illustration */}
        <div>
          <p className="sr-only">
            A preview of Hangar showing project progress, an approval, a file upload, a weekly update and a paid invoice.
          </p>
          <div ref={fitRef} className={s.fit}>
          <div ref={stageRef} className={`${s.stage} ${doors === "closed" ? s.doorsClosed : doors === "open" ? s.doorsOpen : ""}`}>
            <motion.div className={s.arch} aria-hidden="true" style={{ y: useTransform(depth, (v) => (still ? 0 : v * 0.25)) }}>
              <span className={s.archLabel}>HANGAR 01 · CMB</span>
              {/* two leaves a side: the inner leaf rolls further, so they stack as they open */}
              <span className={`${s.door} ${s.dL2}`} />
              <span className={`${s.door} ${s.dL1}`} />
              <span className={`${s.door} ${s.dR2}`} />
              <span className={`${s.door} ${s.dR1}`} />
            </motion.div>
            <IncludedStamp className={s.stampDesk} />
            <motion.div ref={layerRef} className={s.layer}>
              {hangar.features.map((f, i) => {
                const c = CARD[f.card];
                const on = active === i;
                const someone = active !== null;
                const st = stageOf(i);
                const isApproval = f.card === "approval";
                return (
                  <ParallaxSlot
                    key={f.card}
                    id={`hangar-card-${f.card}`}
                    className={c.slot}
                    depth={depth}
                    rate={c.rate}
                    still={still}
                    z={on ? 10 : i + 1}
                    refCb={(el) => {
                      slotRefs.current[i] = el;
                    }}
                    onEnter={() => hoverCard(i)}
                    onLeave={leaveCard}
                  >
                    <div className={s.pop} style={{ "--i": i } as React.CSSProperties}>
                      <motion.div
                        className="h-full"
                        initial={false}
                        animate={
                          env.reduce
                            ? { rotate: c.rot, y: 0, scale: 1, opacity: 1, filter: "blur(0px)" }
                            : on
                              ? { rotate: 0, y: -6, scale: 1.03, opacity: 1 }
                              : { rotate: c.rot, y: 0, scale: 1, opacity: someone ? 0.6 : 1 }
                        }
                        transition={env.reduce ? { duration: 0 } : SPRING}
                      >
                        <div
                          className={`${s.card} ${f.card === "invoice" ? s.dark : ""} ${f.card === "update" ? s.pill : ""} ${f.card === "progress" ? "gap-5 px-6 py-6" : ""} ${on ? s.cardOn : ""} cursor-target`}
                          aria-hidden={isApproval ? undefined : true}
                          onClick={() => pick(i, "card")}
                        >
                          <span
                            className={`${s.badge} ${c.side === "L" ? s.badgeL : s.badgeR} ${on ? s.badgeOn : someone ? s.badgeOff : ""}`}
                            aria-hidden="true"
                          >
                            {pad(i + 1)}
                          </span>
                          {f.card === "progress" && <ProgressCard stage={st} />}
                          {f.card === "approval" && <ApprovalCard />}
                          {f.card === "file" && <FileCard stage={st} />}
                          {f.card === "update" && <UpdateCard stage={st} />}
                          {f.card === "invoice" && <InvoiceCard stage={st} />}
                        </div>
                      </motion.div>
                    </div>
                  </ParallaxSlot>
                );
              })}
            </motion.div>
          </div>
          </div>
          <div className={s.dots}>
            {hangar.features.map((f, i) => (
              <button
                key={f.card}
                type="button"
                aria-label={`Show ${f.title}`}
                className={active === i ? s.dotOn : undefined}
                onClick={() => pick(i, "row")}
              >
                <span />
              </button>
            ))}
          </div>
        </div>

        {/* text */}
        <div>
          <SectionLabel index="04" label="Hangar" />
          <h2 className="h-section mt-8">
            Your whole <span className="accent">flight,</span>
            <br />
            in one place.
          </h2>
          <p className="lede mt-6">{hangar.lead}</p>
          <ul
            className={s.list}
            onMouseLeave={() => {
              if (hoverTimer.current) clearTimeout(hoverTimer.current);
              setHover(null);
            }}
          >
            {hangar.features.map((f, i) => {
              const on = active === i;
              return (
                <li key={f.card}>
                  <button
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    type="button"
                    className={`${s.row} ${on ? s.rowOn : ""} cursor-target`}
                    aria-controls={`hangar-card-${f.card}`}
                    aria-pressed={pinned === i}
                    onMouseEnter={() => hoverRow(i)}
                    onFocus={() => {
                      interact();
                      setHover(i);
                      play(i);
                    }}
                    onBlur={() => setHover(null)}
                    onClick={() => pick(i, "row")}
                  >
                    {/* one soft highlight glides between rows instead of jumping */}
                    {on && (
                      <motion.span
                        layoutId="hangar-row-highlight"
                        className={s.highlight}
                        transition={env.reduce ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 32, mass: 0.8 }}
                        aria-hidden="true"
                      />
                    )}
                    <span className={s.num}>
                      {pad(i + 1)}
                      {/* during the auto-tour a thin ring fills around the number until the next feature */}
                      {on && tour === i && !touched && (
                        <svg className={s.ring} viewBox="0 0 32 32" aria-hidden="true">
                          <motion.circle
                            key={`ring-${tour}`}
                            cx="16"
                            cy="16"
                            r="15"
                            pathLength={1}
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 3.5, ease: "linear" }}
                          />
                        </svg>
                      )}
                    </span>
                    <span className={s.rowBody}>
                      <span className={s.rowTitle}>{f.title}</span>
                      <span className={s.rowText}>{f.text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="sr-only" aria-live="polite">
            {active !== null ? `Showing: ${hangar.features[active].title}` : ""}
          </p>
          <p className="sr-only">Included with every Flyndev project.</p>
        </div>
      </div>
    </section>
  );
}

/** "Included with every Flyndev project" as a round passport stamp; the ring of words turns slowly. */
function IncludedStamp({ className }: { className: string }) {
  const id = useId();
  return (
    <div className={`${s.seal} ${className}`} aria-hidden="true">
      <svg viewBox="0 0 120 120">
        <defs>
          <path id={id} d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" />
        </defs>
        <circle cx="60" cy="60" r="58" fill="#fff" stroke="#F4511E" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="33" fill="none" stroke="#F4511E" strokeWidth="1" strokeDasharray="2 3" />
        <g className={s.sealRing}>
          <text className={s.sealText}>
            <textPath href={`#${id}`} textLength="266" lengthAdjust="spacing">
              Included with every Flyndev project ·
            </textPath>
          </text>
        </g>
        <path d={PLANE_D} fill="#F4511E" transform="translate(60 60) rotate(45) scale(1.5) translate(-12 -12)" />
      </svg>
    </div>
  );
}

/** Absolutely placed card slot that drifts with scroll at its own rate. */
function ParallaxSlot({
  id,
  className,
  depth,
  rate,
  still,
  z,
  refCb,
  onEnter,
  onLeave,
  children,
}: {
  id: string;
  className: string;
  depth: ReturnType<typeof useTransform<number, number>>;
  rate: number;
  still: boolean;
  z: number;
  refCb: (el: HTMLDivElement | null) => void;
  onEnter: () => void;
  onLeave: () => void;
  children: React.ReactNode;
}) {
  const y = useTransform(depth, (v) => (still ? 0 : v * rate));
  // Hover is read here, on the slot, which never springs or scales, so a card lifting under the
  // pointer can't slide out from under it and flicker the hover on and off.
  return (
    <motion.div
      id={id}
      ref={refCb}
      className={`${s.slot} ${className}`}
      style={{ y, zIndex: z }}
      onPointerEnter={(e) => e.pointerType === "mouse" && onEnter()}
      onPointerLeave={(e) => e.pointerType === "mouse" && onLeave()}
    >
      {children}
    </motion.div>
  );
}

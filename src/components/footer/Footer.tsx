"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue } from "motion/react";
import { footer, site } from "@/lib/site";
import Wordmark from "./Wordmark";
import s from "./Footer.module.css";

const PLANE_D =
  "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z";
const CONTRAIL_D = "M-20 76 C 360 66, 700 26, 1180 22";
const EASE = [0.2, 0.8, 0.2, 1] as const;
const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* ---------- tower clock: visitor time vs Colombo, open/closed from footer.towerHours ---------- */

type Tower = { you: string; tower: string; open: boolean; back: string };

function towerNow(now: Date): Tower {
  const { tz, days, open, close } = footer.towerHours;
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
    })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  const wd = WEEK.indexOf(p.weekday);
  const mins = Number(p.hour) * 60 + Number(p.minute);
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const [om, cm] = [toMin(open), toMin(close)];
  const isOpen = days.includes(wd) && mins >= om && mins < cm;

  // Tower wall-clock minus real time = the zone's UTC offset.
  const wallAsUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  const offset = wallAsUtc - (now.getTime() - (now.getTime() % 60000));
  let back = "";
  for (let k = 0; k <= 7 && !back; k++) {
    const dw = (wd + k) % 7;
    if (!days.includes(dw) || (k === 0 && mins >= om)) continue;
    const at = new Date(Date.UTC(+p.year, +p.month - 1, +p.day + k, om / 60, om % 60) - offset);
    back = new Intl.DateTimeFormat(undefined, { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(at);
  }
  const hm = (tzName?: string) =>
    new Intl.DateTimeFormat("en-GB", { timeZone: tzName, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
  return { you: hm(undefined), tower: hm(tz), open: isOpen, back };
}

/* ---------- split-flap tile ---------- */

function Flap({ ch, delay, live }: { ch: string; delay: number; live: boolean }) {
  const [state, setState] = useState({ cur: ch, prev: ch, n: 0, flipping: false });
  useEffect(() => {
    if (ch === state.cur) return;
    if (!live) {
      const t = setTimeout(() => setState((st) => ({ ...st, cur: ch, prev: ch })), 0);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setState((st) => ({ cur: ch, prev: st.cur, n: st.n + 1, flipping: true })), delay);
    const t2 = setTimeout(() => setState((st) => ({ ...st, prev: st.cur, flipping: false })), delay + 190);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [ch, delay, live, state.cur]);
  const { cur, prev, n, flipping } = state;
  return (
    <span className={s.tile}>
      {/* static halves: new top, old bottom until the flap lands */}
      <span className={`${s.half} ${s.top}`}>{cur}</span>
      <span className={`${s.half} ${s.bot}`}>
        <span>{flipping ? prev : cur}</span>
      </span>
      {flipping && (
        <>
          <span key={`t${n}`} className={`${s.half} ${s.top} ${s.flipTop}`}>
            {prev}
          </span>
          <span key={`b${n}`} className={`${s.half} ${s.bot} ${s.flipBot}`} style={{ animationDelay: "90ms" }}>
            <span>{cur}</span>
          </span>
        </>
      )}
    </span>
  );
}

/* ---------- footer ---------- */

export default function Footer({ base = "" }: { base?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const [dest, setDest] = useState(0);
  const [tower, setTower] = useState<Tower | null>(null);
  const [live, setLive] = useState(false); // animations allowed (JS on, motion ok)
  const [copied, setCopied] = useState(false);

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const pr = useMotionValue(88);
  const wordY = useMotionValue(0);
  const wordO = useMotionValue(0.09);

  // One shared timer for the split-flap and the tower clock, paused off-screen and in hidden tabs.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = rootRef.current;
    if (!el) return;
    let visible = false;
    let ticks = 0;
    let id: ReturnType<typeof setInterval> | undefined;
    const tick = () => {
      ticks++;
      const t = towerNow(new Date());
      setTower((prev) => (prev && prev.you === t.you && prev.tower === t.tower && prev.open === t.open && prev.back === t.back ? prev : t));
      if (!reduce && ticks % 3 === 0) setDest((d) => (d + 1) % footer.destinations.length);
    };
    const run = () => {
      clearInterval(id);
      if (!visible || document.hidden) return;
      tick();
      id = setInterval(tick, 1000);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(el);
    const onVis = () => run();
    document.addEventListener("visibilitychange", onVis);
    const t0 = setTimeout(() => {
      setLive(!reduce);
      setTower(towerNow(new Date()));
    }, 0);
    return () => {
      io.disconnect();
      clearInterval(id);
      clearTimeout(t0);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // The landing: plane flies the contrail, drops to the wordmark and taxis to a stop. Once per visit.
  useEffect(() => {
    const root = rootRef.current;
    const word = wordRef.current;
    if (!root || !word) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ns = "http://www.w3.org/2000/svg";
    const probe = document.createElementNS(ns, "path");
    probe.setAttribute("d", CONTRAIL_D);
    const svg = document.createElementNS(ns, "svg");
    svg.style.cssText = "position:absolute;width:0;height:0";
    svg.appendChild(probe);
    document.body.appendChild(svg);
    const L = probe.getTotalLength();

    const W = () => root.clientWidth;
    const along = (t: number) => {
      const k = W() / 1440;
      const a = probe.getPointAtLength(t * L);
      const b = probe.getPointAtLength(Math.min(L, t * L + 1));
      const ang = (Math.atan2(b.y - a.y, (b.x - a.x) * k) * 180) / Math.PI + 90;
      return { x: a.x * k - 9, y: a.y - 9, r: ang };
    };
    const finalPos = () => {
      const rr = root.getBoundingClientRect();
      const wr = word.getBoundingClientRect();
      const svgEl = word.querySelector("svg")!.getBoundingClientRect();
      return { x: Math.min(svgEl.right - rr.left + 8, W() - 26), y: wr.bottom - rr.top - 22, r: 90 };
    };
    const setPos = (p: { x: number; y: number; r: number }) => {
      px.set(p.x);
      py.set(p.y);
      pr.set(p.r);
    };

    let seen = false;
    try {
      seen = sessionStorage.getItem("fd-footer-landed") === "1";
    } catch {}
    let landed = seen || reduce;
    if (landed) setPos(finalPos());
    else {
      setPos(along(0));
      wordY.set(word.clientHeight * 0.3); // rises out of the floor from 30% down
      wordO.set(0.04);
    }
    const onResize = () => landed && setPos(finalPos());
    window.addEventListener("resize", onResize);

    const ctl: { stop: () => void }[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || landed) return;
        io.disconnect();
        try {
          sessionStorage.setItem("fd-footer-landed", "1");
        } catch {}
        ctl.push(animate(wordY, 0, { duration: 1.2, ease: EASE }), animate(wordO, 0.09, { duration: 1.2, ease: EASE }));
        ctl.push(
          animate(0, 1, {
            duration: 1.6,
            ease: EASE,
            onUpdate: (t) => setPos(along(t)),
            onComplete: async () => {
              const f = finalPos();
              const start = { x: px.get(), y: py.get() };
              const touch = { x: f.x - 70, y: f.y };
              const a1 = animate(0, 1, {
                duration: 0.9,
                ease: EASE,
                onUpdate: (t) => setPos({ x: start.x + (touch.x - start.x) * t, y: start.y + (touch.y - start.y) * t * t, r: 88 + 34 * Math.sin(Math.PI * t) }),
              });
              ctl.push(a1);
              await a1;
              const a2 = animate(touch.x, f.x, { duration: 0.6, ease: [0.3, 0.7, 0.3, 1], onUpdate: (x) => setPos({ x, y: f.y, r: 90 }) });
              ctl.push(a2);
              await a2;
              landed = true;
            },
          }),
        );
      },
      { threshold: 0.25 },
    );
    if (!landed) io.observe(root);
    return () => {
      io.disconnect();
      ctl.forEach((c) => c.stop());
      window.removeEventListener("resize", onResize);
      svg.remove();
    };
  }, [px, py, pr, wordY, wordO]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = site.email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const backToGate = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const focusTop = () => {
      const h = document.querySelector("h1");
      if (h instanceof HTMLElement) {
        h.tabIndex = -1;
        h.focus({ preventScroll: true });
      }
    };
    if (reduce) {
      window.scrollTo({ top: 0, behavior: "instant" });
      focusTop();
      return;
    }
    animate(window.scrollY, 0, {
      duration: Math.min(1.6, 0.6 + window.scrollY / 6000),
      ease: EASE,
      onUpdate: (v) => window.scrollTo({ top: v, behavior: "instant" }),
      onComplete: focusTop,
    });
  };

  const code = footer.destinations[live ? dest : 0];
  const year = new Date().getFullYear();

  return (
    <footer id="contact" ref={rootRef} className={s.root}>
      <svg className={s.contrail} viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">
        <path d={CONTRAIL_D} fill="none" stroke="#F4511E" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="2 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <motion.svg
        viewBox="0 0 24 24"
        className={`${s.plane} ${s.planeLive}`}
        style={{ x: px, y: py, rotate: pr }}
        aria-hidden="true"
      >
        <path d={PLANE_D} />
      </motion.svg>

      <div className={`wrap ${s.inner}`}>
        {/* next departure */}
        <div className={s.band}>
          <p className="sr-only">Next departure: your project. File a flight plan.</p>
          <span className={`${s.bandMuted} ${s.bandOpt}`} aria-hidden="true">
            Next departure
          </span>
          <span className={s.route} aria-hidden="true">
            CMB <span className={s.bandMuted}>→</span>
            <span className={s.flaps}>
              {code.split("").map((c, i) => (
                <Flap key={i} ch={c} delay={i * 40} live={live} />
              ))}
            </span>
          </span>
          <span className={s.bandOpt} aria-hidden="true">
            Your project
          </span>
          <span className={s.boarding} aria-hidden="true">
            <i className={s.blink} />
            <span className={s.blink}>Boarding</span>
          </span>
          <a href="/contact" className={`${s.cta} cursor-target`} data-cursor-label="Flight plan">
            File a flight plan
            <span aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none">
                <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </a>
        </div>

        <div className={s.cols}>
          <div className={s.lead}>
            <p className={s.leadTitle}>
              Clear skies <em>ahead.</em>
            </p>
            <p className={s.leadText}>{footer.lead}</p>
            <div className={s.clock}>
              {tower ? (
                <>
                  <span>
                    Your time<b>{tower.you}</b>
                  </span>
                  <span>
                    Tower (Colombo)<b>{tower.tower}</b>
                  </span>
                  <span className={s.tower}>
                    Tower is <i className={tower.open ? s.open : undefined} aria-hidden="true" />
                    <b style={{ marginLeft: 0 }}>{tower.open ? "Open" : "Closed"}</b>·{" "}
                    {tower.open ? `replies within ${footer.replyTime}` : `back ${tower.back}`}
                  </span>
                </>
              ) : (
                <span className={s.tower}>Replies within {footer.replyTime}</span>
              )}
            </div>
          </div>

          <nav className={s.col} aria-label="Site sections">
            <span className={s.label}>Terminal</span>
            <ul>
              {footer.sections.map((l) => (
                <li key={l.href}>
                  <FLink href={`${base}${l.href}`}>{l.label}</FLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={s.col} aria-label="Pages">
            <span className={s.label}>Gates</span>
            <ul>
              {footer.pages.map((l) => (
                <li key={l.href}>
                  <FLink href={l.href}>{l.label}</FLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className={`${s.col} ${s.freq}`}>
            <span className={s.label}>Frequency</span>
            <span className="flex flex-wrap items-center">
              <FLink href={`mailto:${site.email}`}>{site.email}</FLink>
              <button type="button" className={`${s.copy} cursor-target`} onClick={copyEmail} aria-label="Copy email address">
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <rect x="8" y="8" width="12" height="12" rx="2" />
                  <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
                </svg>
              </button>
              <span className={s.copied} aria-live="polite">
                {copied ? "Copied" : ""}
              </span>
            </span>
            <FLink href={`https://instagram.com/${site.instagram}`} external>
              Instagram ↗
            </FLink>
            {site.linkedin && (
              <FLink href={site.linkedin} external>
                LinkedIn ↗
              </FLink>
            )}
            <span className="text-[13px] text-faint">
              Worldwide, remote <span className="block font-mono text-[11.5px]">{site.hq}</span>
            </span>
          </div>
        </div>

        <div className={s.bottom}>
          <span>© {year} Flyndev, Colombo, Sri Lanka</span>
          <span className="flex flex-wrap items-center gap-5">
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
            <span className={s.go}>
              <i aria-hidden="true" />
              All systems go
            </span>
            <button type="button" className={`${s.gate} cursor-target`} onClick={backToGate} aria-label="Back to gate">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={PLANE_D} />
              </svg>
            </button>
          </span>
        </div>
      </div>

      <div ref={wordRef} className={`wrap ${s.word}`} aria-hidden="true">
        <motion.div className="absolute inset-0" style={{ y: wordY, opacity: wordO }}>
          <Wordmark style={{ opacity: 1 }} />
        </motion.div>
      </div>
    </footer>
  );
}

function FLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      className={`${s.link} cursor-target`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <svg className={s.lp} viewBox="0 0 24 24" aria-hidden="true">
        <path d={PLANE_D} />
      </svg>
      {children}
    </a>
  );
}

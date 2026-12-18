"use client";

import { useEffect, useRef, useState } from "react";
import { footer, site } from "@/lib/site";
import { tween, type Tween } from "@/lib/tween";
import { haltGlide } from "@/lib/smooth";
import Airport from "./Airport";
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

/* ---------- footer ---------- */

export default function Footer({ base = "" }: { base?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<SVGSVGElement>(null);
  const liftRef = useRef<HTMLDivElement>(null);
  const [tower, setTower] = useState<Tower | null>(null);

  // Timer for the tower clock, paused off-screen and in hidden tabs.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let visible = false;
    let id: ReturnType<typeof setInterval> | undefined;
    const tick = () => {
      const t = towerNow(new Date());
      setTower((prev) => (prev && prev.you === t.you && prev.tower === t.tower && prev.open === t.open && prev.back === t.back ? prev : t));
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
    const plane = planeRef.current;
    const lift = liftRef.current;
    if (!root || !word || !plane || !lift) return;
    // the plane's position, written straight to its transform (same order Motion used: translate, then rotate)
    let pos = { x: 0, y: 0, r: 88 };
    const setWord = (y: number, o: number) => {
      lift.style.transform = y ? `translateY(${y}px)` : "none";
      lift.style.opacity = String(o);
    };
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
      // touches down on the airport's runway, then hands over to the scene's own traffic
      return { x: Math.min(W() * 0.62, W() - 26), y: wr.top - rr.top + wr.height * 0.2, r: 90 };
    };
    const setPos = (p: { x: number; y: number; r: number }) => {
      pos = p;
      plane.style.transform = `translateX(${p.x}px) translateY(${p.y}px) rotate(${p.r}deg)`;
    };

    let seen = false;
    try {
      seen = sessionStorage.getItem("fd-footer-landed") === "1";
    } catch {}
    let landed = seen || reduce;
    if (landed) {
      setPos(finalPos());
      plane.style.opacity = "0";
    }
    else {
      setPos(along(0));
      setWord(word.clientHeight * 0.3, 0); // rises out of the floor from 30% down
    }
    const onResize = () => landed && setPos(finalPos());
    window.addEventListener("resize", onResize);

    const ctl: Tween[] = [];
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || landed) return;
        io.disconnect();
        try {
          sessionStorage.setItem("fd-footer-landed", "1");
        } catch {}
        const y0 = word.clientHeight * 0.3;
        ctl.push(tween(0, 1, { duration: 1.2, ease: EASE, onUpdate: (t) => setWord(y0 * (1 - t), t) }));
        const fly = async () => {
          const a0 = tween(0, 1, { duration: 1.6, ease: EASE, onUpdate: (t) => setPos(along(t)) });
          ctl.push(a0);
          await a0;
          const f = finalPos();
          const start = { x: pos.x, y: pos.y };
          const touch = { x: f.x - 70, y: f.y };
          const a1 = tween(0, 1, {
            duration: 0.9,
            ease: EASE,
            onUpdate: (t) => setPos({ x: start.x + (touch.x - start.x) * t, y: start.y + (touch.y - start.y) * t * t, r: 88 + 34 * Math.sin(Math.PI * t) }),
          });
          ctl.push(a1);
          await a1;
          const a2 = tween(touch.x, f.x, { duration: 0.6, ease: [0.3, 0.7, 0.3, 1], onUpdate: (x) => setPos({ x, y: f.y, r: 90 }) });
          ctl.push(a2);
          await a2;
          ctl.push(tween(1, 0, { duration: 0.5, ease: EASE, onUpdate: (o) => (plane.style.opacity = String(o)) }));
          landed = true;
        };
        void fly();
      },
      { threshold: 0.25 },
    );
    if (!landed) io.observe(word);
    return () => {
      io.disconnect();
      ctl.forEach((c) => c.stop());
      window.removeEventListener("resize", onResize);
      svg.remove();
    };
  }, []);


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
    haltGlide(); // stop a smooth-scroll glide first so the climb back up isn't pulled the other way
    tween(window.scrollY, 0, {
      duration: Math.min(1.6, 0.6 + window.scrollY / 6000),
      ease: EASE,
      onUpdate: (v) => window.scrollTo({ top: v, behavior: "instant" }),
    }).then(focusTop);
  };

  const year = new Date().getFullYear();

  return (
    <footer id="contact" ref={rootRef} className={`${s.root} band`}>
      {/* the airport lives behind the footer's content; it rises in with the landing */}
      <div ref={liftRef} className={s.airportLift}>
        <Airport />
      </div>
      <svg className={s.contrail} viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">
        <path d={CONTRAIL_D} fill="none" stroke="#F4511E" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="2 7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg ref={planeRef} viewBox="0 0 24 24" className={`${s.plane} ${s.planeLive}`} style={{ transform: "rotate(88deg)" }} aria-hidden="true">
        <path d={PLANE_D} />
      </svg>

      <div className={`wrap ${s.inner}`}>

        <div className={s.cols}>
          <div className={s.lead}>
            <p className={s.leadTitle}>
              Clear skies <em>ahead.</em>
            </p>
            <p className={s.leadText}>{footer.lead}</p>
            <div className={s.clock}>
              {tower && (
                <div className={s.dials}>
                  <Dial time={tower.you} label="Your time" />
                  <Dial time={tower.tower} label="Colombo tower" accent />
                </div>
              )}
              <p className={s.tower}>
                <i className={tower?.open ? s.open : undefined} aria-hidden="true" />
                {tower ? (tower.open ? `Tower open, replies within ${footer.replyTime}` : `Tower closed, back ${tower.back}`) : `Replies within ${footer.replyTime}`}
              </p>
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
            <FLink href={`mailto:${site.email}`}>{site.email}</FLink>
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

      {/* room at the bottom for the airport's ground */}
      <div ref={wordRef} className={s.word} aria-hidden="true" />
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

/** A wall clock like the row behind an airline desk: one dial per city, the time in figures beneath. */
function Dial({ time, label, accent }: { time: string; label: string; accent?: boolean }) {
  const [h, m] = time.split(":").map(Number);
  return (
    <div className={s.dial}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="31" fill="#fff" stroke="var(--line-strong, #cbd0d3)" />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="32" y1="4.5" x2="32" y2={i % 3 === 0 ? 10 : 7} stroke="#141414" strokeOpacity={i % 3 === 0 ? 0.8 : 0.3} transform={`rotate(${i * 30} 32 32)`} />
        ))}
        <line x1="32" y1="35" x2="32" y2="18" stroke="#141414" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m / 2} 32 32)`} />
        <line x1="32" y1="36" x2="32" y2="10.500" stroke={accent ? "#F4511E" : "#141414"} strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${m * 6} 32 32)`} />
        <circle cx="32" cy="32" r="2.4" fill={accent ? "#F4511E" : "#141414"} />
      </svg>
      <span>
        {label}
        <b>{time}</b>
      </span>
    </div>
  );
}

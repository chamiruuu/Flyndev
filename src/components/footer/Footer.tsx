"use client";

import { useEffect, useRef, useState } from "react";
import { footer, site } from "@/lib/site";
import { tween } from "@/lib/tween";
import { haltGlide } from "@/lib/smooth";
import { WORDMARK_MARKUP } from "./airport-wordmark";
import s from "./Footer.module.css";

/*
 * "Final approach" (owner pick, 2026-12-18: minimal, premium, a completely new footer). Dark ink. One line of
 * invitation and the email, a few quiet links, then the FLYNDEV wordmark set across the full width as a runway:
 * the edge lights below it run toward the touchdown point, and once per session a small plane glides down and
 * touches down on the letters' baseline. Without JavaScript or with reduced motion it is a still picture.
 */

const PLANE_D =
  "M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z";
const EASE = [0.2, 0.8, 0.2, 1] as const;
const LIGHTS = 44;
// the logo's letters in their own colour (currentColor), the wing stays orange
const WORD = WORDMARK_MARKUP.replace(/#141414/gi, "currentColor");

const hm = (tz?: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date());

export default function Footer({ base = "" }: { base?: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<SVGSVGElement>(null);
  const [times, setTimes] = useState<{ you: string; tower: string } | null>(null);

  // Clocks: the visitor's time and Colombo's, refreshed while the footer is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const tick = () => setTimes({ you: hm(), tower: hm(footer.tz) });
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (!e.isIntersecting) return;
      tick();
      id = setInterval(tick, 15000);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, []);

  // The approach: the wordmark rises onto the runway, the edge lights run, the plane lands (once per session).
  useEffect(() => {
    const root = rootRef.current;
    const runway = runwayRef.current;
    const plane = planeRef.current;
    if (!root || !runway || !plane) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let landed = false;
    try {
      landed = sessionStorage.getItem("fd-footer-landed") === "1";
    } catch {}
    if (!landed) root.classList.add(s.armed); // hidden only once script is here, so no-JS shows the full picture

    let anim: Animation | undefined;
    const land = () => {
      const W = runway.clientWidth;
      const H = runway.clientHeight;
      const ground = H - (runway.querySelector(`.${s.lights}`) as HTMLElement).offsetHeight - 14; // just above the lights
      const P = 26; // plane size
      const at = (x: number, y: number, r: number, o = 1): Keyframe => ({
        transform: `translate(${x - P / 2}px, ${y - P / 2}px) rotate(${r}deg)`,
        opacity: o,
      });
      // a shallow glide in from the upper left, flare just before the line, touch down, roll out and fade
      anim = plane.animate(
        [
          { ...at(-W * 0.05, ground - H * 0.95, 104, 0), offset: 0 },
          { ...at(W * 0.06, ground - H * 0.78, 104), offset: 0.12 },
          { ...at(W * 0.34, ground - 10, 98), offset: 0.58 },
          { ...at(W * 0.42, ground - 1, 87), offset: 0.68 },
          { ...at(W * 0.55, ground, 90), offset: 0.84 },
          { ...at(W * 0.63, ground, 90, 0), offset: 1 },
        ],
        { duration: 4200, delay: 700, easing: "cubic-bezier(.33,.0,.2,1)", fill: "both" },
      );
      anim.finished.then(() => anim?.cancel(), () => {});
    };

    const io = new IntersectionObserver(
      ([e]) => {
        root.classList.toggle(s.live, e.isIntersecting); // the edge lights only run while you can see them
        if (!e.isIntersecting || landed) return;
        landed = true;
        try {
          sessionStorage.setItem("fd-footer-landed", "1");
        } catch {}
        root.classList.remove(s.armed);
        land();
      },
      { threshold: 0.35 },
    );
    io.observe(runway);
    return () => {
      io.disconnect();
      anim?.cancel();
    };
  }, []);

  // The site cursor is ink; over this dark footer it turns light (TargetCursor reads html.cursor-light).
  const light = (on: boolean) => () => document.documentElement.classList.toggle("cursor-light", on);
  useEffect(() => () => document.documentElement.classList.remove("cursor-light"), []);

  const backToTop = () => {
    const focusTop = () => {
      const h = document.querySelector("h1");
      if (h instanceof HTMLElement) {
        h.tabIndex = -1;
        h.focus({ preventScroll: true });
      }
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
    <footer id="contact" ref={rootRef} className={s.root} onPointerEnter={light(true)} onPointerLeave={light(false)}>
      <div className={`wrap ${s.top}`}>
        <div>
          <p className={s.kicker}>{footer.kicker}</p>
          <h2 className={s.title}>
            Let&apos;s get you <span className={s.accent}>airborne.</span>
          </h2>
        </div>
        <div className={s.reach}>
          <a href={`mailto:${site.email}`} className={`${s.email} cursor-target`}>
            <span>{site.email}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
          <a href="/contact" className={`${s.cta} cursor-target`}>
            File a flight plan
          </a>
        </div>
      </div>

      <div className={`wrap ${s.cols}`}>
        <nav aria-label="Site sections">
          <span className={s.label}>Studio</span>
          <ul>
            {footer.sections.map((l) => (
              <li key={l.href}>
                <a className={`${s.link} cursor-target`} href={`${base}${l.href}`}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Pages">
          <span className={s.label}>Pages</span>
          <ul>
            {footer.pages.map((l) => (
              <li key={l.href}>
                <a className={`${s.link} cursor-target`} href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <span className={s.label}>Elsewhere</span>
          <ul>
            <li>
              <a className={`${s.link} cursor-target`} href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noopener noreferrer">
                Instagram ↗
              </a>
            </li>
            {site.linkedin && (
              <li>
                <a className={`${s.link} cursor-target`} href={site.linkedin} target="_blank" rel="noopener noreferrer">
                  LinkedIn ↗
                </a>
              </li>
            )}
          </ul>
        </div>
        <div>
          <span className={s.label}>Tower</span>
          <p className={s.avail}>
            <i aria-hidden="true" />
            {footer.availability}
          </p>
          {times && (
            <dl className={s.clocks}>
              <div>
                <dt>Your time</dt>
                <dd>{times.you}</dd>
              </div>
              <div>
                <dt>Colombo</dt>
                <dd>{times.tower}</dd>
              </div>
            </dl>
          )}
        </div>
      </div>

      {/* the runway: the wordmark is the strip, its edge lights run toward the touchdown point */}
      <div ref={runwayRef} className={s.runway} aria-hidden="true">
        <div className={s.word}>
          <svg viewBox="28 486 1028 106" dangerouslySetInnerHTML={{ __html: WORD }} />
        </div>
        <div className={s.lights}>
          {Array.from({ length: LIGHTS }, (_, i) => (
            <i key={i} style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
        <svg ref={planeRef} viewBox="0 0 24 24" className={s.plane}>
          <path d={PLANE_D} />
        </svg>
      </div>

      <div className={`wrap ${s.bottom}`}>
        <span>
          © {year} Flyndev · Colombo, Sri Lanka · <span className={s.mono}>{site.hq}</span>
        </span>
        <span className={s.legal}>
          <a className={`${s.link} cursor-target`} href="/privacy">
            Privacy
          </a>
          <a className={`${s.link} cursor-target`} href="/terms">
            Terms
          </a>
          <button type="button" className={`${s.top2} cursor-target`} onClick={backToTop} aria-label="Back to top">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d={PLANE_D} />
            </svg>
          </button>
        </span>
      </div>
    </footer>
  );
}

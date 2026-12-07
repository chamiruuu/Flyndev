"use client";

import { useEffect, useRef } from "react";
import { SCENE, V, VIEW } from "./airport-scene";

/**
 * The footer airport. The scene is server-rendered SVG (a still picture without JavaScript or with reduced
 * motion); on screen, Web Animations move its groups with translate/opacity only, and everything pauses
 * while the footer is off screen or the tab is hidden. Tap a plane and it hops; hover or tap the tower
 * and it talks.
 */

type Key = [offset: number, y: number, z: number, opacity: number, easing?: string];
const RADIO = [
  "FD 104, cleared for takeoff, runway 24",
  "FD 211, taxi to gate 2 via alpha",
  "Gate 1: one passenger still running",
  "Wind 240 at 8, have a good flight",
  "Tower to all: coffee is ready",
];
const HOP = ["FD 2X, that was not a cleared departure", "Please keep all wheels on the ground", "Nice hop. Do not do it again"];

export default function Airport() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = host.current;
    if (!root) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const q = (sel: string) => root.querySelector<SVGElement>(sel);
    const qa = (sel: string) => Array.from(root.querySelectorAll<SVGElement>(sel));
    const anims: Animation[] = [];
    const loop = (el: Element | null, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
      if (!el) return;
      const a = el.animate(frames, { iterations: Infinity, ...opts });
      anims.push(a);
    };
    const tr = ([x, y]: [number, number]) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    const fillBox = (el: SVGElement | null, origin: string) => {
      if (!el) return;
      el.style.transformBox = "fill-box";
      el.style.transformOrigin = origin;
    };

    /** a plane flying along the runway (−y) with its shadow on the ground */
    const flight = (id: string, y0: number, z0: number, keys: Key[], duration: number) => {
      loop(
        q(`[data-a="${id}"]`),
        keys.map(([offset, y, z, op, easing]) => ({ offset, transform: tr(V(0, y - y0, z - z0)), opacity: op, easing: easing ?? "linear" })),
        { duration },
      );
      loop(
        q(`[data-a="${id}-sh"]`),
        keys.map(([offset, y, z, op, easing]) => {
          const d = 0.4 * (z - z0);
          return { offset, transform: tr(V(d, y - y0 + d, 0)), opacity: op * Math.max(0, 1 - z / 220), easing: easing ?? "linear" };
        }),
        { duration },
      );
    };

    if (!reduce) {
      const RUN = 22000;
      // departure: rolls, rotates off the ground, climbs out of the top
      flight("dep", -150, 44, [
        [0, 250, 0, 0],
        [0.03, 250, 0, 1, "cubic-bezier(.55,0,1,1)"],
        [0.3, -40, 0, 1, "cubic-bezier(.2,.3,.6,1)"],
        [0.48, -600, 190, 1],
        [0.5, -650, 210, 0],
        [1, -650, 210, 0],
      ], RUN);
      // arrival: comes in from the bottom left, touches down, rolls out past the top
      flight("arr", 430, 46, [
        [0, 820, 170, 0],
        [0.5, 820, 170, 0],
        [0.53, 760, 150, 1],
        [0.75, 250, 0, 1, "cubic-bezier(.25,.6,.4,1)"],
        [1, -700, 0, 1],
      ], RUN);
      // taxiing in off the runway, in step with the arrival leaving
      loop(
        q('[data-a="taxi"]'),
        [
          { offset: 0, transform: tr(V(-50, 0)), opacity: 0 },
          { offset: 0.05, transform: tr(V(-46, 0)), opacity: 1, easing: "ease-in-out" },
          { offset: 0.42, transform: tr(V(48, 0)), opacity: 1 },
          { offset: 0.47, transform: tr(V(52, 0)), opacity: 0 },
          { offset: 1, transform: tr(V(52, 0)), opacity: 0 },
        ],
        { duration: RUN },
      );

      // ground traffic
      loop(q('[data-a="truck"]'), [{ transform: tr([0, 0]) }, { transform: tr(V(80, 0)), offset: 0.45 }, { transform: tr(V(80, 0)), offset: 0.55 }, { transform: tr([0, 0]) }], { duration: 14000, easing: "ease-in-out" });
      loop(
        q('[data-a="carts"]'),
        [
          { transform: tr(V(-70, 0)), opacity: 0 },
          { transform: tr(V(-56, 0)), opacity: 1, offset: 0.1 },
          { transform: tr(V(50, 0)), opacity: 1, offset: 0.8 },
          { transform: tr(V(60, 0)), opacity: 0, offset: 0.9 },
          { transform: tr(V(60, 0)), opacity: 0 },
        ],
        { duration: 12000 },
      );
      loop(q('[data-a="bus"]'), [{ transform: tr(V(0, -50)) }, { transform: tr(V(0, 70)) }], { duration: 9000, easing: "ease-in-out", direction: "alternate" });

      // people: a queue walks out to the bus, the crew paces, one passenger is late (again)
      loop(
        q('[data-a="queue"]'),
        [
          { transform: tr([0, 0]), opacity: 0 },
          { transform: tr(V(-4, 0)), opacity: 1, offset: 0.08 },
          { transform: tr(V(-28, 0)), opacity: 1, offset: 0.85 },
          { transform: tr(V(-32, 0)), opacity: 0, offset: 0.93 },
          { transform: tr(V(-32, 0)), opacity: 0 },
        ],
        { duration: 16000 },
      );
      loop(q('[data-a="crew"]'), [{ transform: tr([0, 0]) }, { transform: tr(V(0, 24)) }], { duration: 5200, easing: "ease-in-out", direction: "alternate" });
      loop(
        q('[data-a="late"]'),
        [
          { transform: tr([0, 0]), opacity: 0 },
          { transform: tr([0, 0]), opacity: 0, offset: 0.3 },
          { transform: tr(V(6, -2)), opacity: 1, offset: 0.34 },
          { transform: tr(V(112, -40)), opacity: 1, offset: 0.78 },
          { transform: tr(V(117, -42)), opacity: 0, offset: 0.84 },
          { transform: tr(V(117, -42)), opacity: 0 },
        ],
        { duration: 9000 },
      );
      qa("[data-step]").forEach((el, i) => {
        const late = el.closest('[data-a="late"]');
        loop(el, [{ transform: "translateY(0)" }, { transform: `translateY(${late ? -2 : -1.2}px)` }], { duration: late ? 140 : 360, delay: -i * 90, direction: "alternate" });
      });

      // the sky and the details
      loop(q('[data-a="birds"]'), [{ transform: tr([-520, 40]) }, { transform: tr([760, -60]) }], { duration: 19000 });
      qa("[data-wing]").forEach((el, i) => {
        fillBox(el, "50% 50%");
        loop(el, [{ transform: "scaleY(1)" }, { transform: "scaleY(-0.5)" }], { duration: 280, delay: -i * 70, direction: "alternate" });
      });
      const sock = q('[data-a="sock"]');
      fillBox(sock, "0% 50%");
      loop(sock, [{ transform: "skewY(-6deg) scaleX(0.92)" }, { transform: "skewY(7deg) scaleX(1)" }], { duration: 1300, easing: "ease-in-out", direction: "alternate" });
      loop(q('[data-a="lamp"]'), [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0.15, offset: 0.55 }, { opacity: 0.15 }], { duration: 1400 });
      const radar = q('[data-a="radar"]');
      fillBox(radar, "50% 50%");
      loop(radar, [{ transform: "scaleX(1)" }, { transform: "scaleX(0.12)" }, { transform: "scaleX(1)" }], { duration: 1800 });
      qa("[data-light]").forEach((el) => {
        const n = Number(el.getAttribute("data-light"));
        loop(el, [{ opacity: 0.25 }, { opacity: 1, offset: 0.1 }, { opacity: 0.25, offset: 0.3 }, { opacity: 0.25 }], { duration: 1500, delay: n * 110 });
      });
      qa("[data-win]").forEach((el, i) => {
        loop(el, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 0.85, offset: 0.43 }, { opacity: 0.85, offset: 0.8 }, { opacity: 0, offset: 0.83 }, { opacity: 0 }], { duration: 7000 + i * 2300, delay: -i * 1700 });
      });
    }

    // ---------- the tower talks ----------
    const radio = q('[data-a="radio"]');
    const radioText = q("[data-radio-text]");
    let line = 0;
    let hideT: ReturnType<typeof setTimeout> | undefined;
    const say = (text: string) => {
      if (!radio || !radioText) return;
      radioText.textContent = text;
      // the bubble grows leftwards from the tower to fit the line
      const box = q("[data-radio-box]");
      const tip = Number(radioText.getAttribute("x"));
      if (box && radioText instanceof SVGTextElement) {
        const w = radioText.getComputedTextLength() + 24;
        box.setAttribute("x", String(tip + 12 - w));
        box.setAttribute("width", String(w));
      }
      clearTimeout(hideT);
      if (reduce) radio.setAttribute("opacity", "1");
      else radio.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 220, fill: "forwards", easing: "ease-out" });
      hideT = setTimeout(() => {
        if (reduce) radio.setAttribute("opacity", "0");
        else radio.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
      }, 2800);
    };
    const tower = q("[data-tower]");
    const talk = () => say(RADIO[line++ % RADIO.length]);
    tower?.addEventListener("pointerenter", talk);
    tower?.addEventListener("click", talk);

    // ---------- tap a plane and it hops ----------
    let hops = 0;
    const hoppers = qa('[data-a="g1"], [data-a="g2"], [data-a="taxi"]');
    const onHop = (e: Event) => {
      const body = (e.currentTarget as SVGElement).querySelector<SVGElement>("[data-b]");
      if (!body || reduce) return;
      fillBox(body, "50% 50%");
      body.animate(
        [
          { transform: "translateY(0) rotate(0deg)" },
          { transform: "translateY(-26px) rotate(-7deg)", offset: 0.45, easing: "ease-in" },
          { transform: "translateY(0) rotate(0deg)", offset: 0.85 },
          { transform: "translateY(-3px) rotate(0deg)", offset: 0.92 },
          { transform: "translateY(0) rotate(0deg)" },
        ],
        { duration: 760, easing: "ease-out" },
      );
      say(HOP[hops++ % HOP.length]);
    };
    hoppers.forEach((el) => {
      el.style.cursor = "pointer";
      el.addEventListener("click", onHop);
    });

    // ---------- run only while visible ----------
    let visible = false;
    const sync = () => anims.forEach((a) => (visible && !document.hidden ? a.play() : a.pause()));
    anims.forEach((a) => a.pause());
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    io.observe(root);
    document.addEventListener("visibilitychange", sync);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      clearTimeout(hideT);
      tower?.removeEventListener("pointerenter", talk);
      tower?.removeEventListener("click", talk);
      hoppers.forEach((el) => el.removeEventListener("click", onHop));
      anims.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <div ref={host} className="absolute inset-0">
      <svg
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        preserveAspectRatio="xMaxYMid slice"
        className="block h-full w-full"
        role="img"
        aria-label="A small airport: planes take off and land, passengers walk to the gates, and the Flyndev control tower watches over it all."
        dangerouslySetInnerHTML={{ __html: SCENE }}
      />
    </div>
  );
}

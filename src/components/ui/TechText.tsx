"use client";

/**
 * TechText, from React Bits (reactbits.dev), ported to TypeScript and changed to sit inside a heading:
 * the word is real text in the heading's own font, and a canvas draws over it at the same size and on the
 * same baseline. The canvas covers the whole section around it, so a dragged letter can go anywhere in it. Only the "letter" reveal is kept: the letter under the pointer turns into a dashed outline
 * in a selection frame with blinking specks; letters can be dragged (they spring back) and a click kicks them.
 * While nobody is pointing, the reveal sweeps along the word by itself. Without JavaScript it is plain text.
 */
import { useEffect, useRef } from "react";
import { onLoaderDone } from "@/lib/preloader";
import "./TechText.css";

const LABEL_FONT = "10px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const SPRING = 320;
const KICK_DECAY = 0.62;
/** Space kept clear around the word and frame on each frame (specks and the label), in px. */
const MARGIN = 48;

type Vec = { x: number; y: number };
type Box = { x1: number; y1: number; x2: number; y2: number };
type Sprite = { image: HTMLCanvasElement; left: number; top: number };
type Glyph = { char: string; x: number; box: Box; offset: Vec; velocity: Vec; outline: number; fill: Sprite; dashes: Sprite };
type Word = { size: number; baseline: number; left: number; right: number; top: number; bottom: number };

export type TechTextProps = {
  text: string;
  className?: string;
  dashLength?: number;
  dashGap?: number;
  strokeWidth?: number;
  specks?: number;
  bounce?: number;
  speed?: number;
  sweep?: boolean;
  labels?: boolean;
  clickKick?: boolean;
};

const approach = (current: number, target: number, dt: number, seconds: number) =>
  current + (target - current) * (1 - Math.exp(-dt / seconds));

const noise = (...values: number[]) => {
  let h = 2166136261;
  for (const value of values) {
    h = Math.imul(h ^ (value | 0), 16777619);
    h ^= h >>> 13;
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return (h >>> 0) / 4294967296;
};

const signed = (value: number) => (value > 0 ? `+${value}` : value < 0 ? `−${-value}` : "0");

export default function TechText({
  text,
  className = "",
  dashLength = 4,
  dashGap = 2,
  strokeWidth = 1.5,
  specks = 15,
  bounce = 0.4,
  speed = 1,
  sweep = true,
  labels = true,
  clickKick = true,
}: TechTextProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const baselineRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const wordEl = wordRef.current;
    const baselineEl = baselineRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const probe = document.createElement("canvas").getContext("2d");
    if (!root || !wordEl || !baselineEl || !canvas || !ctx || !probe) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const damping = 2 * Math.sqrt(SPRING) * (1 - Math.min(1, Math.max(0, bounce)) * 0.96);
    let dpr = 1;
    let width = 1;
    let height = 1;
    let ink = "#f4511e";
    let font = "";
    let spacing = "0px";
    let raf = 0;
    let last = 0;
    let visible = false;
    let alive = true;
    let fontsReady = false;
    let dirty = true;
    let word: Word | null = null;
    // where the canvas starts, relative to the word's box; the part of it drawn on last frame
    let ox = 0;
    let oy = 0;
    let dirty2: Box | null = null;
    const area = (root.closest("section") as HTMLElement | null) ?? document.body;
    let glyphs: Glyph[] = [];
    let clock = 0;
    let cleared = false; // the self-sweep waits for the preloader to lift
    let pulse = 0;
    let placed = false;
    let dragging = -1;
    const kicks: { index: number; at: number; velocity: number }[] = [];
    const press = { x: 0, y: 0, time: 0, index: -1 };
    const pointer = { x: 0, y: 0, inside: false };
    const grab = { x: 0, y: 0 };
    const lens = { x: 0, y: 0 };
    const frame = { x1: 0, y1: 0, x2: 0, y2: 0, alpha: 0, index: -1 };

    const setFont = (c: CanvasRenderingContext2D) => {
      c.font = font;
      if ("letterSpacing" in c) c.letterSpacing = spacing;
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
    };

    const sprite = (char: string, x: number, box: Box, baseline: number, stroke: boolean): Sprite => {
      const pad = Math.ceil(strokeWidth * 2 + 4);
      const left = box.x1 - pad;
      const top = box.y1 - pad;
      const image = document.createElement("canvas");
      image.width = Math.max(1, Math.ceil((box.x2 - box.x1 + pad * 2) * dpr));
      image.height = Math.max(1, Math.ceil((box.y2 - box.y1 + pad * 2) * dpr));
      const c = image.getContext("2d");
      if (!c) return { image, left, top };
      c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
      setFont(c);
      if (stroke) {
        c.lineJoin = "round";
        c.lineWidth = strokeWidth * 2;
        c.strokeStyle = ink;
        c.setLineDash([Math.max(1, dashLength), Math.max(1, dashGap)]);
        c.strokeText(char, x, baseline);
        c.globalCompositeOperation = "destination-out";
        c.fillText(char, x, baseline);
      } else {
        c.fillStyle = ink;
        c.fillText(char, x, baseline);
      }
      return { image, left, top };
    };

    /** Reads the heading's font, size and baseline, and rebuilds the letters to match. */
    const layout = () => {
      const style = getComputedStyle(wordEl);
      const size = parseFloat(style.fontSize);
      const rootBox = root.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const areaBox = area.getBoundingClientRect();
      ox = rootBox.left - areaBox.left;
      oy = rootBox.top - areaBox.top;
      width = Math.ceil(areaBox.width);
      height = Math.ceil(areaBox.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      canvas.style.left = `${-ox}px`;
      canvas.style.top = `${-oy}px`;
      dirty2 = null;
      ink = style.color;
      font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
      spacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;

      const x = wordEl.getBoundingClientRect().left - rootBox.left + ox;
      const baseline = baselineEl.getBoundingClientRect().bottom - rootBox.top + oy;
      setFont(probe);
      const m = probe.measureText(text);
      word = {
        size,
        baseline,
        left: x - m.actualBoundingBoxLeft,
        right: x + m.actualBoundingBoxRight,
        top: baseline - m.actualBoundingBoxAscent,
        bottom: baseline + m.actualBoundingBoxDescent,
      };
      let prefix = "";
      glyphs = [];
      for (const char of Array.from(text)) {
        prefix += char;
        if (!char.trim()) continue;
        const own = probe.measureText(char);
        const gx = x + probe.measureText(prefix).width - own.width;
        const box = {
          x1: gx - own.actualBoundingBoxLeft,
          y1: baseline - own.actualBoundingBoxAscent,
          x2: gx + own.actualBoundingBoxRight,
          y2: baseline + own.actualBoundingBoxDescent,
        };
        glyphs.push({
          char,
          x: gx,
          box,
          offset: { x: 0, y: 0 },
          velocity: { x: 0, y: 0 },
          outline: 0,
          fill: sprite(char, gx, box, baseline, false),
          dashes: sprite(char, gx, box, baseline, true),
        });
      }
      dragging = -1;
      frame.index = -1;
      frame.alpha = 0;
    };

    const glyphAt = (x: number, y: number) => {
      if (!word || y < word.top - 24 || y > word.bottom + 24) return -1;
      let best = -1;
      let bestDistance = 28;
      glyphs.forEach((glyph, i) => {
        const x1 = glyph.box.x1 + glyph.offset.x;
        const x2 = glyph.box.x2 + glyph.offset.x;
        const d = x < x1 ? x1 - x : x > x2 ? x - x2 : 0;
        if (d < bestDistance) {
          bestDistance = d;
          best = i;
        }
      });
      return best;
    };

    const blit = (art: Sprite, dx: number, dy: number) =>
      ctx.drawImage(art.image, Math.round((art.left + dx) * dpr), Math.round((art.top + dy) * dpr));

    const crisp = (value: number) => (Math.round(value * dpr) + 0.5) / dpr;

    const perimeterPoint = (distance: number, w: number, h: number) => {
      const around = 2 * (w + h);
      let d = ((distance % around) + around) % around;
      if (d < w) return [frame.x1 + d, frame.y1, 0, -1];
      d -= w;
      if (d < h) return [frame.x2, frame.y1 + d, 1, 0];
      d -= h;
      if (d < w) return [frame.x2 - d, frame.y2, 0, 1];
      d -= w;
      return [frame.x1, frame.y2 - d, -1, 0];
    };

    const drawSpecks = (a: number) => {
      const w = frame.x2 - frame.x1;
      const h = frame.y2 - frame.y1;
      if (w < 2 || h < 2) return;
      const perimeter = 2 * (w + h);
      const seed = frame.index + 1;
      const grid = 3;
      for (let k = 0; k < specks; k++) {
        const period = 0.5 + noise(seed, k, 11) * 1.2;
        const t = pulse / period + noise(seed, k, 17);
        const cycle = Math.floor(t);
        const life = t - cycle;
        if (life > 0.7) continue;
        const [px, py, nx, ny] = perimeterPoint(noise(seed, k, cycle) * perimeter, w, h);
        const pick = noise(seed, k, cycle, 2);
        const size = pick < 0.46 ? 2 : pick < 0.7 ? 3 : pick < 0.84 ? 5 : pick < 0.94 ? 8 : 11;
        const large = size >= 8;
        const out = (large ? 9 : 4) + Math.floor(noise(seed, k, cycle, 1) * 5) * grid;
        const x = frame.x1 + Math.round((px + nx * out - frame.x1) / grid) * grid;
        const y = frame.y1 + Math.round((py + ny * out - frame.y1) / grid) * grid;
        const tone = noise(seed, k, cycle, 3);
        const blink = life < 0.06 || (life > 0.32 && life < 0.36) ? 0.35 : 1;
        const left = Math.round(x - size / 2);
        const top = Math.round(y - size / 2);
        ctx.globalAlpha = a * (large ? 0.3 + 0.4 * tone : 0.3 + 0.6 * tone) * blink;
        if (tone < 0.26 || (large && tone < 0.78)) {
          ctx.strokeRect(left + 0.5, top + 0.5, size, size);
          if (large && tone > 0.5) ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
        } else {
          ctx.fillRect(left, top, size, size);
        }
      }
      for (let j = 0; j < 2; j++) {
        const head = (pulse * 0.42 * speed + j * 0.5) * perimeter;
        for (let i = 0; i < 4; i++) {
          const [x, y] = perimeterPoint(head - i * 6, w, h);
          const size = i === 0 ? 3 : 2;
          ctx.globalAlpha = a * [0.95, 0.55, 0.32, 0.16][i];
          ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size);
        }
      }
      ctx.globalAlpha = 1;
    };

    const drawFrame = () => {
      const glyph = glyphs[frame.index];
      if (!glyph || frame.alpha < 0.01) return;
      const a = frame.alpha;
      const x1 = crisp(frame.x1);
      const y1 = crisp(frame.y1);
      const x2 = crisp(frame.x2);
      const y2 = crisp(frame.y2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1;

      const moved = Math.hypot(glyph.offset.x, glyph.offset.y);
      if (moved > 1) {
        const hx = (glyph.box.x1 + glyph.box.x2) / 2;
        const hy = (glyph.box.y1 + glyph.box.y2) / 2;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + glyph.offset.x, hy + glyph.offset.y);
        ctx.setLineDash([3, 4]);
        ctx.globalAlpha = 0.45 * a;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.7 * a;
        ctx.fillRect(Math.round(hx) - 2, Math.round(hy) - 2, 4, 4);
      }

      ctx.globalAlpha = 0.5 * a;
      ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
      ctx.globalAlpha = 0.95 * a;
      for (const [cx, cy] of [
        [x1, y1],
        [x2, y1],
        [x2, y2],
        [x1, y2],
      ]) {
        ctx.fillRect(Math.round(cx) - 2, Math.round(cy) - 2, 5, 5);
      }
      ctx.globalAlpha = 1;
      if (specks > 0 && !reducedMotion) drawSpecks(a);

      if (labels) {
        ctx.font = LABEL_FONT;
        if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        ctx.globalAlpha = 0.62 * a;
        ctx.fillText(
          moved > 1
            ? `${signed(Math.round(glyph.offset.x))}, ${signed(Math.round(-glyph.offset.y))}`
            : `${glyph.char}  ${Math.round(glyph.box.x2 - glyph.box.x1)} × ${Math.round(glyph.box.y2 - glyph.box.y1)}`,
          Math.round(frame.x1),
          Math.round(frame.y1) - 7,
        );
        ctx.globalAlpha = 1;
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !fontsReady) return;
      if (dirty) {
        dirty = false;
        layout();
      }
      if (!word) return;
      const view = word;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      pulse += dt;

      const sweeping = sweep && cleared && !reducedMotion && !pointer.inside && dragging < 0;
      if (sweeping) clock += dt * speed;
      const active = pointer.inside || sweeping || dragging >= 0;
      let targetX = pointer.x;
      let targetY = pointer.y;
      if (sweeping) {
        targetX = view.left + (view.right - view.left) * (0.5 - 0.5 * Math.cos(clock * 0.45));
        targetY = view.top + (view.bottom - view.top) * (0.45 + 0.1 * Math.sin(clock * 0.8));
      }
      if (active) {
        const lag = pointer.inside ? 0.05 : 0.22;
        lens.x = placed ? approach(lens.x, targetX, dt, lag) : targetX;
        lens.y = placed ? approach(lens.y, targetY, dt, lag) : targetY;
      }
      placed = active;

      for (let k = kicks.length - 1; k >= 0; k--) {
        if (kicks[k].at > pulse) continue;
        const glyph = glyphs[kicks[k].index];
        if (glyph) glyph.velocity.y -= kicks[k].velocity;
        kicks.splice(k, 1);
      }

      let moving = false;
      glyphs.forEach((glyph, i) => {
        const { offset, velocity } = glyph;
        if (i === dragging) {
          offset.x = approach(offset.x, pointer.x - grab.x, dt, 0.03);
          offset.y = approach(offset.y, pointer.y - grab.y, dt, 0.03);
          velocity.x = 0;
          velocity.y = 0;
          moving = true;
          return;
        }
        if (Math.abs(offset.x) < 0.05 && Math.abs(offset.y) < 0.05 && Math.hypot(velocity.x, velocity.y) < 0.5) {
          offset.x = offset.y = velocity.x = velocity.y = 0;
          return;
        }
        velocity.x += (-SPRING * offset.x - damping * velocity.x) * dt;
        velocity.y += (-SPRING * offset.y - damping * velocity.y) * dt;
        offset.x += velocity.x * dt;
        offset.y += velocity.y * dt;
        moving = true;
      });

      const focus = dragging >= 0 ? dragging : active ? glyphAt(lens.x, lens.y) : -1;
      if (focus >= 0) {
        const { box, offset } = glyphs[focus];
        const goal = { x1: box.x1 + offset.x - 6, y1: box.y1 + offset.y - 6, x2: box.x2 + offset.x + 6, y2: box.y2 + offset.y + 6 };
        if (frame.index < 0 || frame.alpha < 0.02) Object.assign(frame, goal);
        const glide = focus === dragging ? 0.02 : 0.08;
        frame.x1 = approach(frame.x1, goal.x1, dt, glide);
        frame.y1 = approach(frame.y1, goal.y1, dt, glide);
        frame.x2 = approach(frame.x2, goal.x2, dt, glide);
        frame.y2 = approach(frame.y2, goal.y2, dt, glide);
        frame.index = focus;
      }
      frame.alpha = approach(frame.alpha, focus >= 0 ? 1 : 0, dt, 0.1);

      glyphs.forEach((glyph, i) => {
        const target = i === focus && i !== dragging ? 1 : 0;
        glyph.outline = approach(glyph.outline, target, dt, 0.09);
        if (Math.abs(glyph.outline - target) > 0.002) moving = true;
        else glyph.outline = target;
      });

      // The canvas is as big as the section, so only the part with something on it is cleared each frame.
      const box: Box = { x1: view.left, y1: view.top, x2: view.right, y2: view.bottom };
      for (const glyph of glyphs) {
        box.x1 = Math.min(box.x1, glyph.box.x1 + Math.min(0, glyph.offset.x));
        box.y1 = Math.min(box.y1, glyph.box.y1 + Math.min(0, glyph.offset.y));
        box.x2 = Math.max(box.x2, glyph.box.x2 + Math.max(0, glyph.offset.x));
        box.y2 = Math.max(box.y2, glyph.box.y2 + Math.max(0, glyph.offset.y));
      }
      if (frame.alpha > 0.005) {
        box.x1 = Math.min(box.x1, frame.x1);
        box.y1 = Math.min(box.y1, frame.y1);
        box.x2 = Math.max(box.x2, frame.x2);
        box.y2 = Math.max(box.y2, frame.y2);
      }
      const clear = dirty2
        ? { x1: Math.min(box.x1, dirty2.x1), y1: Math.min(box.y1, dirty2.y1), x2: Math.max(box.x2, dirty2.x2), y2: Math.max(box.y2, dirty2.y2) }
        : { x1: 0, y1: 0, x2: width, y2: height };
      dirty2 = box;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(
        Math.floor((clear.x1 - MARGIN) * dpr),
        Math.floor((clear.y1 - MARGIN) * dpr),
        Math.ceil((clear.x2 - clear.x1 + MARGIN * 2) * dpr),
        Math.ceil((clear.y2 - clear.y1 + MARGIN * 2) * dpr),
      );
      for (const glyph of glyphs) {
        const moved = Math.hypot(glyph.offset.x, glyph.offset.y);
        if (moved > 1) {
          ctx.globalAlpha = Math.min(1, moved / 24) * 0.55;
          blit(glyph.dashes, 0, 0);
        }
      }
      for (const glyph of glyphs) {
        if (glyph.outline < 0.999) {
          ctx.globalAlpha = 1 - glyph.outline;
          blit(glyph.fill, glyph.offset.x, glyph.offset.y);
        }
        if (glyph.outline > 0.001) {
          ctx.globalAlpha = glyph.outline;
          blit(glyph.dashes, glyph.offset.x, glyph.offset.y);
        }
      }
      ctx.globalAlpha = 1;
      drawFrame();
      root.dataset.ready = "";

      const settling = moving || kicks.length > 0 || (frame.alpha > 0.01 && frame.alpha < 0.99);
      if ((active || settling) && visible) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (raf || !visible || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const relayout = () => {
      dirty = true;
      wake();
    };
    const locate = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      pointer.x = e.clientX - rect.left + ox;
      pointer.y = e.clientY - rect.top + oy;
    };
    const onMove = (e: PointerEvent) => {
      locate(e);
      pointer.inside = true;
      wake();
    };
    const onLeave = () => {
      if (dragging >= 0) return;
      pointer.inside = false;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      onMove(e);
      const index = e.pointerType !== "mouse" || e.button === 0 ? glyphAt(pointer.x, pointer.y) : -1;
      Object.assign(press, { x: pointer.x, y: pointer.y, time: performance.now(), index });
      if (index < 0) return;
      dragging = index;
      grab.x = pointer.x - glyphs[index].offset.x;
      grab.y = pointer.y - glyphs[index].offset.y;
      root.setPointerCapture(e.pointerId);
    };
    const onUp = (e: PointerEvent) => {
      locate(e);
      dragging = -1;
      const rect = root.getBoundingClientRect();
      pointer.inside =
        e.pointerType === "mouse" &&
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      const tapped =
        e.type === "pointerup" &&
        press.index >= 0 &&
        performance.now() - press.time < 450 &&
        Math.hypot(pointer.x - press.x, pointer.y - press.y) < 6;
      if (tapped && clickKick && !reducedMotion && word) {
        const strength = word.size * 11;
        kicks.push({ index: press.index, at: pulse, velocity: strength });
        for (let d = 1; d < glyphs.length; d++) {
          const velocity = strength * Math.pow(KICK_DECAY, d);
          if (velocity < 30) break;
          for (const j of [press.index - d, press.index + d]) {
            if (j >= 0 && j < glyphs.length) kicks.push({ index: j, at: pulse + d * 0.055, velocity });
          }
        }
      }
      press.index = -1;
      wake();
    };

    root.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerenter", onMove, { passive: true });
    root.addEventListener("pointerdown", onDown, { passive: true });
    root.addEventListener("pointerup", onUp, { passive: true });
    root.addEventListener("pointercancel", onUp, { passive: true });
    root.addEventListener("pointerleave", onLeave, { passive: true });
    const resizeObserver = new ResizeObserver(relayout);
    resizeObserver.observe(root);
    resizeObserver.observe(area);
    window.addEventListener("resize", relayout, { passive: true });
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    intersectionObserver.observe(root);
    const ready = () => {
      fontsReady = true;
      relayout();
    };
    document.fonts.ready.then(ready, ready);
    const stopWaiting = onLoaderDone(() => {
      cleared = true;
      clock = 0;
      wake();
    });

    return () => {
      alive = false;
      stopWaiting();
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("resize", relayout);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerenter", onMove);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointerleave", onLeave);
      delete root.dataset.ready;
    };
  }, [text, dashLength, dashGap, strokeWidth, specks, bounce, speed, sweep, labels, clickKick]);

  return (
    <span ref={rootRef} className={`tech-text ${className}`}>
      <span ref={wordRef} className="tech-text__word">
        {text}
      </span>
      <span ref={baselineRef} className="tech-text__baseline" aria-hidden />
      <canvas ref={canvasRef} className="tech-text__canvas" width={1} height={1} aria-hidden />
    </span>
  );
}

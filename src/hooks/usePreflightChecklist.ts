"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Shared state for the pre-flight checklist and its status box.
 * Auto-runs once when the panel is 40% visible: first tick at 500ms, then every 650ms.
 * Any user toggle cancels the pending auto ticks. Reduced motion ticks everything at once, no flash.
 */
export function usePreflightChecklist(total: number) {
  const [checked, setChecked] = useState<boolean[]>(() => Array(total).fill(false));
  const [flash, setFlash] = useState<number[]>(() => Array(total).fill(0)); // bump to replay the flash
  const panelRef = useRef<HTMLDivElement | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const ran = useRef(false);
  const reduce = useRef(false);

  const stop = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }, []);

  const set = useCallback((i: number, v: boolean, withFlash: boolean) => {
    setChecked((c) => c.map((x, k) => (k === i ? v : x)));
    if (withFlash && v && !reduce.current) setFlash((f) => f.map((x, k) => (k === i ? x + 1 : x)));
  }, []);

  const checkedRef = useRef(checked);
  useEffect(() => {
    checkedRef.current = checked;
  }, [checked]);

  const toggle = useCallback(
    (i: number) => {
      stop();
      set(i, !checkedRef.current[i], true);
    },
    [stop, set],
  );

  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = () => {
      if (ran.current) return;
      ran.current = true;
      for (let i = 0; i < total; i++) {
        timers.current.push(setTimeout(() => set(i, true, true), reduce.current ? 0 : 500 + i * 650));
      }
    };
    const el = panelRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      run();
      return stop;
    }
    const io = new IntersectionObserver(
      (en) => {
        if (en[0].isIntersecting) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [total, set, stop]);

  const checkedCount = checked.filter(Boolean).length;
  return { checked, flash, toggle, checkedCount, allChecked: checkedCount === total, panelRef };
}

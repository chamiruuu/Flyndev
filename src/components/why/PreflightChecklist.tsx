"use client";

import type { CheckItem } from "@/lib/site";
import s from "./Preflight.module.css";

type Props = {
  items: CheckItem[];
  checked: boolean[];
  flash: number[];
  onToggle: (i: number) => void;
  panelRef: React.Ref<HTMLDivElement>;
};

export default function PreflightChecklist({ items, checked, flash, onToggle, panelRef }: Props) {
  return (
    <div className={`${s.vars} ${s.panel}`} ref={panelRef} data-arrive="clipboard">
      <i className={`${s.screw} ${s.a}`} />
      <i className={`${s.screw} ${s.b}`} />
      <i className={`${s.screw} ${s.c}`} />
      <i className={`${s.screw} ${s.d}`} />
      <div className={s.plate}>
        <span>Pre-flight checklist</span>
        <span>Challenge / response</span>
      </div>
      <ul className={s.items} role="group" aria-label="Why choose Flyndev">
        {items.map((x, i) => (
          <li key={x.ch}>
            <button
              type="button"
              role="checkbox"
              aria-checked={checked[i]}
              className={`${s.it} ${flash[i] ? (flash[i] % 2 ? s.flashA : s.flashB) : ""} cursor-target`}
              onClick={() => onToggle(i)}
            >
              <span className={s.box}>
                <svg viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3 8.5l3.2 3.2L13 4.8" />
                </svg>
              </span>
              <span className={s.line}>
                <span className={s.ch}>{x.ch}</span>
                <span className={s.ld} />
                <span className={s.rs}>{x.rs}</span>
              </span>
              <span className={s.dt}>{x.dt}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

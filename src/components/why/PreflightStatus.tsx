import s from "./Preflight.module.css";

export default function PreflightStatus({ checked, total }: { checked: boolean[]; total: number }) {
  const n = checked.filter(Boolean).length;
  const all = n === total;
  const text = all ? "CLEARED FOR TAKEOFF" : n ? "CHECK REMAINING ITEMS" : "CHECKING ITEMS";
  return (
    <div className={`${s.vars} ${s.ann} ${all ? s.go : ""}`} aria-live="polite">
      <small>FLYNDEV · PRE-FLIGHT STATUS</small>
      <div className={s.lamp}>
        <i />
        <span>{text}</span>
      </div>
      <div className={s.meter}>
        {checked.map((_, k) => (
          <b key={k} className={k < n ? s.on : undefined} />
        ))}
      </div>
      <div className={s.cnt}>
        <span>
          {n} / {total} CHECKED
        </span>
        <span>CLIENT-READY</span>
      </div>
    </div>
  );
}

/**
 * Light split-flap text. Each tile is keyed by its character, so a tile that changes remounts and
 * drops in like a flap landing (CSS only; still with reduced motion).
 */
export default function FlapText({
  text,
  pad = 0,
  className = "",
}: {
  text: string;
  /** fixed number of tiles, so the row never changes width */
  pad?: number;
  className?: string;
}) {
  return (
    <span className={`inline-flex gap-[2px] [perspective:240px] ${className}`} aria-hidden>
      {Array.from(text.padEnd(pad, " ")).map((c, i) => (
        <span
          key={i}
          className="relative grid h-[24px] w-[16px] place-items-center rounded-[3px] bg-gradient-to-b from-[#f4f6f6] from-50% to-[#e6e9eb] to-50% font-mono text-[12.5px] font-medium leading-none text-ink"
        >
          <span key={c} className="flap-in" style={{ animationDelay: `${i * 28}ms` }}>
            {c === " " ? " " : c}
          </span>
        </span>
      ))}
    </span>
  );
}

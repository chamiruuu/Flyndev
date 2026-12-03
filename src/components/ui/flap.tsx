/**
 * Light split-flap text. Each tile is keyed by its character, so a tile that changes remounts and
 * drops in like a flap landing (CSS only; still with reduced motion).
 */
export default function FlapText({
  text,
  pad = 0,
  slim = false,
  className = "",
}: {
  text: string;
  /** fixed number of tiles, so the row never changes width */
  pad?: number;
  /** print spaces and punctuation between the tiles instead of giving each one its own */
  slim?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex gap-[2px] [perspective:240px] ${className}`} aria-hidden>
      {Array.from(text.padEnd(pad, " ")).map((c, i) =>
        slim && " :.°-".includes(c) ? (
          <span key={i} className="grid h-[24px] w-[5px] place-items-center font-mono text-[12.5px] leading-none text-faint">
            {c}
          </span>
        ) : (
          <span
            key={i}
            className="relative grid h-[24px] w-[16px] place-items-center rounded-[3px] bg-gradient-to-b from-[#f4f6f6] from-50% to-[#e6e9eb] to-50% font-mono text-[12.5px] font-medium leading-none text-ink"
          >
            <span key={c} className="flap-in" style={{ animationDelay: `${i * 28}ms` }}>
              {c === " " ? " " : c}
            </span>
          </span>
        ),
      )}
    </span>
  );
}

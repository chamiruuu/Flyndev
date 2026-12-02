import Link from "next/link";

export function Arrow({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Plane({ className = "size-[14px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z" />
    </svg>
  );
}

/* Buttons: one height (52px), one radius (pill), one type size. Primary is ink with the orange arrow
   disc (the arrow is an icon, so white on orange meets the 3:1 icon contrast); ghost is plain text with a
   2px underline. Exported as class strings so form buttons can match exactly. */
// Labels are set in the wide caps, like the rest of the interface chrome (nav, signs).
export const btnPrimary =
  "wide group inline-flex shrink-0 whitespace-nowrap min-h-[52px] items-center gap-4 rounded-full bg-ink pl-6 pr-[11px] text-[13px] font-semibold uppercase tracking-[0.04em] text-paper transition-colors duration-200 hover:bg-ink-2 active:scale-[0.98]";
export const btnGhost =
  "wide inline-flex shrink-0 whitespace-nowrap min-h-[52px] items-center rounded-md px-0 sm:px-3 text-[13px] font-semibold uppercase tracking-[0.04em] text-ink underline decoration-ink decoration-2 underline-offset-[7px] transition-colors duration-200 hover:decoration-orange active:scale-[0.98]";

export function ArrowDisc() {
  return (
    <span className="grid size-[30px] place-items-center rounded-full bg-orange text-paper transition-transform duration-300 ease-out group-hover:translate-x-0.5">
      <Arrow />
    </span>
  );
}

type ButtonProps = { href: string; label: string; variant?: "primary" | "ghost"; className?: string };

export function Button({ href, label, variant = "primary", className = "" }: ButtonProps) {
  if (variant === "ghost") {
    return (
      <Link href={href} className={`${btnGhost} ${className}`}>
        {label}
      </Link>
    );
  }
  return (
    <Link href={href} className={`${btnPrimary} ${className}`}>
      {label}
      <ArrowDisc />
    </Link>
  );
}

/** Hero-only kicker: a plain label, its two facts set apart by space. */
export function Eyebrow({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`label flex flex-wrap gap-x-4 ${className}`}>
      {label.split(" · ").map((part) => (
        <span key={part}>{part}</span>
      ))}
    </div>
  );

}

/**
 * The label every section starts with, drawn as an airport gate sign: an orange gate number beside
 * the section name on a black sign, then a hairline to the edge and an optional detail on the right.
 * Ink text on the orange keeps the number readable (5.9:1). Works full width or inside a column.
 */
export function SectionLabel({ index, label, meta, className = "" }: { index: string; label: string; meta?: string; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="wide inline-flex h-7 shrink-0 items-stretch overflow-hidden rounded-[6px] bg-ink text-[11px] font-bold uppercase leading-none tracking-[0.06em]">
        <span className="grid place-items-center bg-orange px-2 text-ink">{index}</span>
        <span className="grid place-items-center px-2.5 text-paper">{label}</span>
      </span>
      <span className="h-px min-w-6 flex-1 bg-line" aria-hidden />
      {meta && (
        <span className="hidden gap-4 truncate text-[13px] font-medium text-faint sm:flex">
          {meta.split(" · ").map((m) => (
            <span key={m}>{m}</span>
          ))}
        </span>
      )}
    </div>
  );
}

/**
 * Full-width section header: the section label, the heading, then the description with an optional
 * "how to use this" hint against the right edge.
 */
export function SectionHead({
  index,
  label,
  meta,
  title,
  children,
  hint,
  className = "",
  as: Tag = "h2",
}: {
  index: string;
  label: string;
  meta?: string;
  title: React.ReactNode;
  children: React.ReactNode;
  hint?: React.ReactNode;
  className?: string;
  /** h1 on pages where this is the page title */
  as?: "h1" | "h2";
}) {
  return (
    <header className={className}>
      <SectionLabel index={index} label={label} meta={meta} />
      <Tag className="h-section mt-8">{title}</Tag>
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <p className="lede !max-w-[42rem]">{children}</p>
        {hint && <p className="flex shrink-0 items-center gap-2 text-[13px] font-medium text-faint">{hint}</p>}
      </div>
    </header>
  );
}

/** Section heading: display text with one italic serif accent word. */
export function Heading({
  pre,
  accent,
  post = "",
  className = "",
  as: Tag = "h2",
}: {
  pre: React.ReactNode;
  accent: string;
  post?: string;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <Tag className={`h-section ${className}`}>
      {pre}
      <span className="accent">{accent}</span>
      {post}
    </Tag>
  );
}

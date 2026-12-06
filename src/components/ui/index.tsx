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
// Labels are Manrope, sentence case, like the nav.
export const btnPrimary =
  "group inline-flex shrink-0 whitespace-nowrap min-h-[52px] items-center gap-4 rounded-full bg-ink pl-6 pr-[11px] text-[15px] font-semibold text-paper transition-colors duration-200 hover:bg-ink-2 active:scale-[0.98]";
export const btnGhost =
  "inline-flex shrink-0 whitespace-nowrap min-h-[52px] items-center rounded-md px-0 sm:px-3 text-[15px] font-semibold text-ink underline decoration-ink decoration-2 underline-offset-[7px] transition-colors duration-200 hover:decoration-orange active:scale-[0.98]";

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

/** Hero-only kicker: what we are, then a tiny live route from Colombo to the world. */
export function Eyebrow({ label, from, to, className = "" }: { label: string; from: string; to: string; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-[14px] font-semibold text-ink ${className}`}>
      <span>{label}</span>
      <span className="flex items-center gap-3 font-medium text-muted">
        {from}
        <span className="sr-only">to</span>
        <span className="relative block h-3 w-14 sm:w-20" aria-hidden>
          <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-line-strong" />
          <span className="route-hop absolute inset-0">
            <Plane className="absolute -left-[6px] top-0 size-[12px] rotate-90 text-orange" />
          </span>
        </span>
        {to}
      </span>
    </div>
  );
}

/**
 * The label every section starts with, drawn like a fix on a flight chart: the section number, a short
 * dashed route leg, the orange triangle that marks a reporting point, then the section's name.
 * No box and no fill. Works full width or inside a column.
 */
export function SectionLabel({ index, label, meta, className = "" }: { index: string; label: string; meta?: string; className?: string }) {
  return (
    // data-enter: picked up by PageEntrance on the inner pages; inert on the home page
    <div data-enter="lift" className={`flex h-7 items-center justify-between gap-4 ${className}`}>
      <span className="flex items-center gap-3">
        <span className="font-mono text-[12px] tabular-nums text-faint">{index}</span>
        <span className="flex items-center gap-1.5" aria-hidden>
          <span className="w-8 border-t border-dashed border-line-strong" />
          <svg viewBox="0 0 14 13" className="h-[12px] w-[13px]" fill="none">
            <path d="M7 1.5 12.8 11.6H1.2Z" stroke="#f4511e" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="text-[15px] font-semibold tracking-[-0.005em] text-ink">{label}</span>
      </span>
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
      <Tag data-enter="head" className="h-section mt-8">
        {title}
      </Tag>
      <div data-enter="lift" className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <p className="lede !max-w-[42rem]">{children}</p>
        {hint && <p className="flex shrink-0 items-center gap-2 text-[13px] font-medium text-faint">{hint}</p>}
      </div>
    </header>
  );
}

/** Section heading: display text with one accent word. */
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

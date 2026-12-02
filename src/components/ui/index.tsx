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

type ButtonProps = { href: string; label: string; variant?: "primary" | "ghost"; className?: string };

/** Pill button. Primary = ink with orange arrow disc. Ghost = white with a line border. */
export function Button({ href, label, variant = "primary", className = "" }: ButtonProps) {
  if (variant === "ghost") {
    return (
      <Link
        href={href}
        className={`inline-flex min-h-[52px] items-center rounded-full border border-line bg-paper px-6 text-[16px] font-medium text-ink transition hover:border-ink ${className}`}
      >
        {label}
      </Link>
    );
  }
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-[52px] items-center gap-[10px] rounded-full bg-ink pl-6 pr-3 text-[16px] font-medium text-paper transition hover:bg-ink-2 ${className}`}
    >
      {label}
      <span className="grid size-[30px] place-items-center rounded-full bg-orange text-paper transition-transform group-hover:translate-x-1">
        <Arrow />
      </span>
    </Link>
  );
}

export function Eyebrow({ label, className = "" }: { label: string; className?: string }) {
  return (
    <div className={`flex items-center gap-[10px] ${className}`}>
      <span className="relative grid size-[7px] place-items-center">
        <span className="absolute size-[15px] rounded-full bg-orange/20" />
        <span className="size-[7px] rounded-full bg-orange" />
      </span>
      <span className="label">{label}</span>
    </div>
  );
}

/**
 * Section header, read top to bottom like a chart's title block:
 * a numbered index line across the page, the heading, then the description with a small
 * "how to use this" hint set against the right edge.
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
      <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em]">
        <span className="grid h-[22px] place-items-center rounded-full bg-ink px-2.5 text-[10.5px] text-paper">{index}</span>
        <span className="text-ink">{label}</span>
        <span className="h-px flex-1 bg-line" aria-hidden />
        {meta && <span className="hidden text-muted sm:inline">{meta}</span>}
      </div>
      <Tag className="h-display mt-6 text-[clamp(44px,5.4vw,78px)]">{title}</Tag>
      <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
        <p className="lede max-w-[680px]">{children}</p>
        {hint && (
          <p className="flex shrink-0 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            {hint}
          </p>
        )}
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
    <Tag className={`h-display ${className}`}>
      {pre}
      <span className="accent">{accent}</span>
      {post}
    </Tag>
  );
}

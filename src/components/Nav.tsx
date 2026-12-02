"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import s from "./Nav.module.css";

// Absolute paths so the same nav works on the home page and on /flights and /contact.
const links = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Services" },
  { href: "/flights", label: "Flights" },
  { href: "/#about", label: "About" },
];

/**
 * At the top of the page the links sit in a rail. Once the page scrolls, the rail folds into the
 * plane button; on desktop it unfolds sideways on hover, focus or click. On phones the plane button
 * opens the full-screen Departures sheet.
 */
export default function Nav() {
  const [compact, setCompact] = useState(false);
  const [open, setOpen] = useState(false); // desktop: rail unfolded while compact
  const [sheet, setSheet] = useState(false); // phones: full-screen menu
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const c = window.scrollY > 120;
      setCompact(c);
      if (!c) setOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = sheet ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheet(false);
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheet]);

  useEffect(
    () => () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    },
    [],
  );

  const isDesktop = () => window.matchMedia("(min-width: 768px)").matches;
  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hideSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(false), 280);
  };

  const cls = [s.header, compact ? s.compact : "", compact && open ? s.open : "", sheet ? s.sheetOpen : ""].join(" ");

  return (
    <header className={cls}>
      <div className={`wrap ${s.bar}`}>
        <div className={s.logoPad}>
          <Link href="/" aria-label="Flyndev home" className={s.logo} onClick={() => setSheet(false)}>
            {/* The logo file is a 1080 square with the wordmark in the middle band; crop to the wordmark. */}
            <Image
              src="/flyndev-logo.svg"
              alt="Flyndev"
              width={1080}
              height={1080}
              priority
              className="absolute left-[-5px] top-[-77px] h-[169px] w-[169px] max-w-none"
            />
          </Link>
        </div>

        <div
          ref={capsuleRef}
          className={s.capsule}
          onPointerEnter={(e) => e.pointerType === "mouse" && compact && show()}
          onPointerLeave={(e) => e.pointerType === "mouse" && hideSoon()}
          onFocus={() => compact && isDesktop() && show()}
          onBlur={(e) => {
            if (!capsuleRef.current?.contains(e.relatedTarget as Node | null)) hideSoon();
          }}
        >
          <button
            type="button"
            className={s.menuBtn}
            aria-label={sheet || open ? "Close menu" : "Open menu"}
            aria-expanded={sheet || (compact && open)}
            aria-controls="nav-links mobile-menu"
            onClick={() => {
              if (isDesktop()) setOpen((v) => !v);
              else setSheet((v) => !v);
            }}
          >
            <span className={s.planeTrail} aria-hidden />
            {/* A plane seen from above, drawn with menu-style strokes: wings, fuselage, tail. */}
            <svg viewBox="0 0 24 24" className={s.plane} aria-hidden>
              <path className={s.wings} d="M2.5 13.5 12 9l9.5 4.5" />
              <path className={s.tail} d="M8.2 20 12 18l3.8 2" />
              <line className={s.body} x1="12" y1="3" x2="12" y2="20" />
              <line className={s.cross} x1="12" y1="3" x2="12" y2="21" />
            </svg>
          </button>

          <nav className={s.rail} aria-label="Main" id="nav-links">
            <div className={s.railInner}>
              <ul className={s.links}>
                {links.map((l, i) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className={s.link}
                      style={{ "--i": i } as React.CSSProperties}
                      tabIndex={compact && !open ? -1 : undefined}
                      onClick={() => setOpen(false)}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <RadioButton onClick={() => setSheet(false)} />
        </div>
      </div>

      <div id="mobile-menu" className={s.sheet} aria-hidden={!sheet}>
        <div className="wrap flex h-full flex-col pb-10 pt-[96px]">
          <span className={`label mb-2 ${s.sheetRow}`} style={{ "--i": 0 } as React.CSSProperties}>
            Departures · from CMB
          </span>
          <ul className="flex flex-col">
            {links.map((l, i) => (
              <li key={l.href} className={`border-b border-line ${s.sheetRow}`} style={{ "--i": i + 1 } as React.CSSProperties}>
                <Link
                  href={l.href}
                  tabIndex={sheet ? undefined : -1}
                  onClick={() => setSheet(false)}
                  className="flex items-baseline justify-between py-[18px]"
                >
                  <span className="h-display text-[38px]">{l.label}</span>
                  <span className="font-mono text-[11px] tracking-[0.1em] text-muted">GATE 0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className={`mt-auto font-mono text-[11px] tracking-[0.12em] text-muted ${s.sheetRow}`} style={{ "--i": 7 } as React.CSSProperties}>
            Tap Radio us to start a project.
          </p>
        </div>
      </div>
    </header>
  );
}

function RadioButton({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/contact" onClick={onClick} className={s.radio} aria-label="Radio us: contact Flyndev">
      <span className={s.radioLabel}>Radio us</span>
      {/* A live radar: rings, a turning sweep, and two contacts that light up as it passes. */}
      <span className={s.radar} aria-hidden>
        <span className={s.cross} />
        <span className={s.sweep} />
        <span className={s.blip} />
        <span className={`${s.blip} ${s.blip2}`} />
        <span className={s.hub} />
      </span>
    </Link>
  );
}

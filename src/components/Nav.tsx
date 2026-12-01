"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const links = [
  { href: "#top", label: "Home" },
  { href: "#services", label: "Services" },
  { href: "#flights", label: "Flights" },
  { href: "#about", label: "About" },
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background,box-shadow] duration-300 ${
        scrolled ? "bg-paper/85 shadow-[0_1px_0_#ebe6e1] backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="wrap flex h-[76px] items-center justify-between lg:h-[116px]">
        <Link href="#top" aria-label="Flyndev home" className="relative block h-[15px] w-[160px] overflow-hidden">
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

        <nav className="hidden items-center gap-4 md:flex" aria-label="Main">
          <ul className="flex gap-1 rounded-full border border-line bg-paper p-[5px]">
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  className="block rounded-full px-4 py-2 text-[14.5px] leading-[1.5] text-ink-2 transition hover:bg-cream"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <RadioButton />
        </nav>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-full border border-line bg-paper md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative block h-[10px] w-[18px]">
            <span
              className={`absolute left-0 h-[1.5px] w-full bg-ink transition-transform ${open ? "top-1/2 rotate-45" : "top-0"}`}
            />
            <span
              className={`absolute left-0 h-[1.5px] w-full bg-ink transition-transform ${open ? "top-1/2 -rotate-45" : "bottom-0"}`}
            />
          </span>
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-x-0 top-[76px] bottom-0 bg-paper transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <div className="wrap flex h-full flex-col pb-10 pt-6">
          <span className="label mb-4">Departures</span>
          <ul className="flex flex-col">
            {links.map((l, i) => (
              <li key={l.label} className="border-b border-line">
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-5"
                >
                  <span className="h-display text-[40px]">{l.label}</span>
                  <span className="font-mono text-[12px] text-muted">GATE 0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-auto">
            <RadioButton onClick={() => setOpen(false)} />
          </div>
        </div>
      </div>
    </header>
  );
}

function RadioButton({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="#contact"
      onClick={onClick}
      className="group inline-flex h-[46px] items-center gap-3 rounded-full bg-ink pl-5 pr-2 text-[14px] text-[#fbfaf7]"
    >
      Radio us
      <span className="relative grid size-[30px] place-items-center rounded-full bg-orange">
        <span className="absolute inset-0 rounded-full bg-orange motion-safe:animate-ping2" />
        <svg viewBox="0 0 12 12" className="relative size-[11px]" aria-hidden>
          <path d="M2 6a4 4 0 0 1 4-4M2 6a4 4 0 0 0 4 4" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <circle cx="7" cy="6" r="1.4" fill="#fff" />
        </svg>
      </span>
    </Link>
  );
}

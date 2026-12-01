import { Button, Heading } from "./ui";

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-line bg-cream">
      <div className="wrap py-20 sm:py-24">
        <span className="label">Tower frequency open</span>
        <Heading pre="Ready when you are for " accent="takeoff." className="mt-4 max-w-[900px] text-[clamp(40px,5.4vw,72px)]" />
        <div className="mt-8 flex flex-wrap gap-4">
          <Button href="mailto:hello@flyndev.com" label="Start your flight" />
          <Button href="#process" label="Our flight path" variant="ghost" />
        </div>
      </div>
      <div className="wrap flex flex-col justify-between gap-3 border-t border-line py-6 font-mono text-[11px] tracking-[0.12em] text-muted sm:flex-row">
        <span>© {new Date().getFullYear()} FLYNDEV · COLOMBO, SRI LANKA</span>
        <span>CMB · 6.9°N 79.9°E · FLYING WORLDWIDE</span>
      </div>
    </footer>
  );
}

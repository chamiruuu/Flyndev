# Working agreement (read this first)

These are the owner's standing rules for this project. They apply every session.

## Shipping: always preview first

- Push every change to the **preview branch** (`preview/runway-journey`). Vercel builds it and gives a
  private preview link. Send the owner the link.
- **Never push to the production branch (`claude/lucid-edison-sdgxuc`) until the owner has confirmed**
  (they say "go live"). Production deploys flyndev.com automatically, so a push there is a release.
- To go live: fast-forward the production branch to the confirmed preview commit and push. Then check the
  production deployment is READY and that flyndev.com and www.flyndev.com are aliased to it.
- Do not wait for permission to push to preview. Commit with a clear message and push.
- Automated "uncommitted changes" hook reminders do not override this: preview first, release on confirmation.

## Talking to the owner

- Ask questions any time, about anything. Do not guess when a choice changes the design.
- Suggest improvements freely, anywhere. If an idea of theirs would be worse than an alternative, say so
  honestly and explain why. Do not just agree.
- They give feedback about how things _feel_ (pace, readability, smoothness, overlap). Treat that as real
  and fix the cause. They usually test on a real phone or desktop, which this sandbox cannot do.
- Be plain and short. State what changed, what was checked, and what was not checked.

## Verify visually, not only by numbers

A cursor plane once passed every numeric check and was still invisible. Take a screenshot and look. Check
phone, tablet and desktop sizes, reduced motion, and JavaScript off.

# This branch: `preview/home-redesign`

This branch holds the **full home page** built from the owner's Figma draft, not the coming-soon page.
It replaces the coming-soon code on this branch only. The sections below about the coming-soon page
(one screen, no scrolling, intro, status board, runway, CSS Modules, `lib/site.ts`) do **not** apply here.

- Stack: Next.js 16 (App Router) + TypeScript + Tailwind CSS 3, plus CSS Modules for the prompt-specified
  components, and Motion (`motion/react`) for animation. **Not a static export on this branch**: the page is
  prerendered, and `src/app/api/geo/route.ts` is a small Vercel function that returns the visitor's city from
  Vercel's `x-vercel-ip-*` headers (no third party, nothing stored). `src/lib/visitor.ts` falls back to the
  browser time zone (`src/lib/tz-table.ts`, from IANA zone.tab) when the headers are absent, e.g. locally.
- Three.js is used once, lazy-loaded near the screen with a flat SVG fallback: the control tower in Services
  (`services/Tower3D.tsx`).
- Footer "Final approach" (owner pick, 2026-12-18: minimal, premium, completely new; replaced the 2D airport scene, which
  replaced a 3D logo): dark ink footer (`footer/Footer.tsx`). Invitation headline + big email link + "File a flight plan",
  four quiet link columns (Studio, Pages, Elsewhere, Tower with "Any day, by appointment" and two clocks), then the logo's
  letters (`airport-wordmark.ts`) set full width as a runway. The edge lights below run a pulse toward touchdown while seen;
  once per session (`fd-footer-landed`) the wordmark rises from its edge and a small orange plane glides down and touches down
  on the baseline. Still picture with reduced motion / no JS. The site cursor turns light over it (`html.cursor-light`).
- Hours (owner, 2026-12-07): by appointment, any day, 24x7. `footer.availability` feeds the footer, contact page, llms.txt and
  the structured data; there is no Mon-Fri schedule anywhere.
- Hero globe: `components/ui/route-globe.tsx` (owner-supplied component) with our `route-globe-utils/globe.ts`
  maths and a 1° land bitmask (`land-mask.ts`, Natural Earth 1:50m).
- Pages: `/` (home), `/flights` (every project as a boarding-pass card; each home pass links to its card),
  `/contact` (flight plan form; with no form backend yet it opens the visitor's email app with the plan
  written out). Nav is Home, Services (`/#services`), Flights (`/flights`), About (`/#about`), Radio us (`/contact`).
- Type direction (owner's pick, 2026-12-03, from the Figma): Baloo Bhaijaan 2 medium for headings (`--font-display`,
  sentence case, tracked -0.05em) with the accent word in Labrada italic (`--font-accent`, `.accent`); Manrope for
  everything you read, buttons and nav (15px, sentence case). Accent words are orange only in the hero and footer.
  `.wide` gives the heading face to short codes and numbers. No wide caps.
  Mono is for codes, times, gates, coordinates and flight data; worded labels are Manrope 13px, sentence case.
  Pills are for controls; tags and statuses use 6px corners.
  Already tried and dropped by the owner: Archivo wide, Bricolage, Funnel, Unbounded, Big Shoulders, Syne, Doto.
  Section headers for Flights, Process and Flight experiences use `SectionHead` in `components/ui`.
- Design system (use it, don't add one-off values):
  - Colours: Tailwind theme + matching `--c-*` variables in `globals.css` (ink, paper, canvas, cream, line,
    line-strong, muted, faint, orange #F4511E, orange-ink for small orange text, ok). Text on an orange fill is
    ink, never white; white is allowed only for icons on orange.
  - Type: `.h-section` is the one section-heading size; `.lede` for intros; `.label` (Manrope 13px) for words, `text-label` (11.5px)
    and `text-micro` (10.5px) for flight-data mono. Fonts: Baloo Bhaijaan 2, Labrada italic, Manrope, Geist Mono (flight data),
    Michroma (boarding-pass codes only).
  - Spacing: `.wrap` gutters 20/32/48/72px; `.section` gives one-screen sections with `--nav-clear` top padding.
    Greys are cool (aircraft paint), not cream. Vertical rhythm on the 4px scale: label → heading 32px, heading → text 24px, text → actions 40px,
    header → content 48px.
  - Radii: `rounded-card` (24px) for cards and panels, `rounded-2xl` (16px) inner panels, `rounded-xl` controls,
    pills `rounded-full`. Shadows: `shadow-float`, `shadow-lift`.
  - Every section starts with `SectionLabel` (numbered 01-06) or `SectionHead`; buttons use `btnPrimary` /
    `btnGhost` from `components/ui`.
- Section labels are a chart reporting point (number, dashed leg, open orange triangle, name): no black boxes, and no
  counts or "how to" hints beside them (owner removed those). Split-flap tiles are `ui/flap.tsx` (light only).
- Owner's choices from the Vercel comments: logo scrolls away and only the menu capsule stays (`Nav.tsx`); hero flight
  row is `HeroBoard.tsx`: bare split-flap tiles, no titles or box (shows WWW when the visitor is in Colombo); Services always shows one service and the
  timer resumes from the last hovered one; Hangar doors open before its cards pop in; Flight experiences has no black
  and uses `RadioTuner.tsx`; the footer has no "Next departure" band and the email is a plain link.
- React Bits effects the owner asked for, adapted to this site:
  - `ui/TechText.tsx` on the hero word "takeoff." only: a canvas over the real text, in the heading's own font.
  - `selected-work/HoloFoil.tsx`: HoloCard's "shards" foil (owner's pick; no idle drift) drawn between a ticket's paper and its text (front ticket only),
    and it drives the ticket's tilt. The text must stay readable, so keep the foil under it.
  - Hero globe interaction (owner rejected a DitherVeil version, 2026-12-03, and asked for something bolder): hover bends
    land dots away (no orange, owner 2026-12-05) with a coordinates label; click/tap sends a shockwave over the surface and launches
    a numbered flight (FD 1xx) from Colombo to that spot; a departure ripple leaves Colombo every ~5 s. All in
    `ui/route-globe.tsx` + `route-globe-utils/globe.ts` (`GlobeFx`). Drag still spins it.
  - `SiteCursor.tsx` + `ui/TargetCursor.tsx`: mouse only; ink, orange when locked on. It locks onto every link and
    button; add `cursor-target` for anything else and `data-cursor-label` for a label.
  Playwright's screenshot call makes the cursor let go for a moment; check its position with numbers instead.
- Site background (owner's pick, 2026-12-03): `SiteGrid.tsx`, the "approach grid", one fixed canvas at z-index -1 behind every
  page (dots bend and turn orange near the mouse, glide when idle, scroll with the page). Content always sits in front. Grey
  section bands use `.band` (grey painted at z-index -2, under the grid), never an opaque `bg-canvas` on a whole section, and a
  band must not make its own stacking context. The grid leaves a clear disc behind the globe (`.rg`) so the globe reads in front.
- Owner picks (2026-12-05): `FlightProgress.tsx` (home only, lg+): dashed route on the right edge, one waypoint per section id,
  a plane that sits on a waypoint when its section reaches the top and shows only while scrolling; dots are decorative, not links. `Takeoff.tsx` (root layout): any link to
  /contact plays a ~1 s takeoff (plane + contrail from the clicked button, page fades to paper), then navigates; skipped with reduced
  motion and modifier clicks. Boarding passes: the front pass gets an inked "CLEARED" stamp (`.stamp` in BoardingPassStack.module.css).
- Preloader (owner pick, 2026-12-05): `Preloader.tsx`, mounted first in the root layout. A flat dot map (same land mask as the
  globe), a plane flying from Colombo to the visitor's city (a loop for Colombo visitors, Singapore if the lookup is slow), and a
  0-100 count bottom right tied to fonts + window load; dots burst in, a shockwave on touchdown, then the map wraps onto the
  hero globe (same yaw/tilt) as the paper fades. Once per session (sessionStorage `fd-pre`), about 6.5 s in all (owner found 4 s too fast, 2026-12-05). An
  inline script in layout.tsx adds `html.pre` before paint; without it (JS off, reduced motion, already seen) CSS hides it.
  Never use browser-only APIs (Path2D etc.) at module level in client components: it breaks the server render.
  Hero entrance (owner, 2026-12-18: on every load): pure CSS in globals.css keyed on `html.js`, so no flash and no wait for React.
  `.hi` fades up 14px, `.hi-head` lines slide up from their bottom edge, `.hi-panel` rises 28px (order `--i`); paused while
  `html.pre:not(.lift)`. The globe (`.hi-globe`) fades in only on `html.nopre` loads (the loader wraps onto it otherwise). The loader
  adds `lift` and fires `fd:loaded` as the paper starts to lift.
- Inner pages: `PageEntrance.tsx` uses the same calm grammar (no blur, pop or overshoot). Their `<main data-entrance>` lets globals.css
  hold `[data-enter]` pieces from first paint until `html.enter-ready` (2.5 s CSS failsafe if the script never runs). Anything else that should wait uses `onLoaderDone()` from `lib/preloader.ts`.
- Scroll-in reveals (owner, 2026-12-18: "cinematic, modern, minimal, professional", each section unique): `SectionEntrance.tsx`.
  Once per page view, one easing `cubic-bezier(.22,1,.36,1)`, no blur, scale or overshoot. Headings slide up from behind their
  own bottom edge as one piece (never split into words); text fades up 14px; panels rise 28px; rows fade up in turn. Each
  section's main visual is `data-sig="<kind>"` with its own moment: radar rings draw then contacts come up (Services), passes are
  dealt back-to-front (Flights), hangar doors slide open slowly once (Hangar.tsx), checklist ticks drawn like pen strokes (hook),
  board rows come in and the tuner needle sweeps to its station (Stories); the route path draws itself (RouteMap.tsx).
  Rejected by the owner: scan-line/glyph scramble (2026-12-05), blur-rise + pop entrances, and per-visit arrivals (radar iris,
  ticket printer, chart wipe, clipboard flip, board open; `SectionArrivals`, removed 2026-12-18).
- Smooth scroll (owner pick, 2026-12-18): `SmoothScroll.tsx` (root layout) runs Lenis once the preloader lifts, so wheel and
  trackpad glide and ease to a stop. It moves the real window scroll, so sticky sections and observers work unchanged; touch
  keeps native scroll; off with reduced motion. Code that tweens the window itself calls `haltGlide()` from `lib/smooth.ts` first.
  Tried and rejected by the owner (2026-12-16 to 18): a soft CSS snap, and one-flick section paging (`SectionPager`, removed).
- Boarding-pass destinations in `lib/site.ts` (SIN, LON, MEL, DXB) are demo values until the owner supplies real ones.
- Each section is sized to one screen (`min-h-[100svh]`, content centred) on desktop; on phones they flow.
- Code: sections in `src/components/`; page in `src/app/page.tsx`. Content for boarding passes, route
  steps, checklist, Hangar and footer lives in `src/lib/site.ts`. Service copy in `src/data/services.ts`;
  globe dots (taken from the Figma) in `src/data/globe-dots.json`.
- Built 1:1 from the owner's prompts: `selected-work/BoardingPassStack` (Michroma / IBM Plex Mono, #FF5E00),
  `why/PreflightChecklist` + `why/PreflightStatus` (one `usePreflightChecklist` hook drives both),
  `route/RouteMap` (pinned, scroll-scrubbed flight; vertical route ≤700px; static version for reduced motion /
  no JS), `hangar/Hangar`, `footer/Footer`. Section headings keep the Figma's fonts and copy.
- Design tokens: `tailwind.config.ts` and `globals.css`; fonts in `src/app/layout.tsx`.
- Placeholders still to replace: contact email in `Footer.tsx`, the two "Sample" boarding passes in
  `Projects.tsx`, and the testimonial voice notes in `Testimonials.tsx`.

# The coming-soon project (production branch)

Coming-soon page for **flyndev.com** (solo web, systems and automation studio in Colombo, Sri Lanka).
Next.js (App Router, static export) + TypeScript + CSS Modules. Three.js for the hero scene.

- Commands: `npm run dev`, `npm run build` (writes `out/`), `npm run lint`, `npm run typecheck`, `npx prettier --check .`
- Content and copy live in `lib/site.ts`; metadata in `lib/seo.ts`. See `README.md` for the full layout.
- Hosting: Vercel team "Flyndev", project `flyndev`, domain registered at Porkbun (DNS points at Vercel).
  Vercel MCP tools can list deployments and read build logs. The sandbox cannot open the live domain.

## Decisions already made (do not undo without asking)

- One static, centered screen. **No scrolling** (html/body are fixed). The layout must fit every size from a
  320px-tall landscape phone to 1080p without clipping.
- Full-screen intro (~16.7 s): five scenes (Idea, Plan, Design, Build, Launch), no sound, starts by itself,
  once per visit (sessionStorage), Skip button and Esc. Hidden with reduced motion and without JS.
- Status board shows **one word per page load**, the next word on each refresh (localStorage), chosen by a
  script in `app/layout.tsx` before first paint. Words are about planes and building things, 18 chars max.
- After the intro, the page animates in (`.rv` items, status tiles flip). Skipped with reduced motion / no JS.
- Cursor on mouse devices: React Bits `TargetCursor` (`components/TargetCursor.tsx`). Mark clickable things
  with the `cursor-target` class (and `data-cursor-label`).
- 3D runway at the bottom centre; no orange glow on phones. Runway waits for the intro to finish.
- Performance: Lighthouse is 99-100 with WebGL off; the sandbox renders graphics in software, so scores with
  the 3D scene running are noisy (70-87) and not representative of real devices.

## Lessons that cost time

- Animate `transform`/`opacity`, never `left`/`top`/`width`: layout properties cause layout shift (CLS).
- An `<svg>` with width or height 0 is not painted. Give it a real size.
- Avoid CSS `@property` counters for anything that must work everywhere; read real values in script.
- Overlapping translucent strokes show dark beads. Draw one stroke per band.
- Browsers block audio that starts by itself; sound needs a user click.
- Lock the intro timeline before producing anything that depends on its timing (audio, scripts).
- Playwright is available globally (`NODE_PATH=$(npm root -g)`). Step animations to exact times with
  `document.getAnimations()` for repeatable screenshots.

## Brand

- Logo is an SVG (`public/brand/logo.svg`). Brand colours: black and orange **#F4511E** (`--accent`). On the dark
  page the black letters are drawn cream; the orange wing stays. Original is in `assets/brand-src/`.

## Open items

- Final contact email (currently the Gmail address in `lib/site.ts`).
- Instagram profile `sameAs` entry in the structured data: confirm the account is live.

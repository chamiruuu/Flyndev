# Footer airport scene (design)

## Intent
The last band of the footer (today the 3D wordmark, `footer/Logo3D.tsx`) becomes a small, living airport:
the owner's idea, "airport, radio tower in a corner, planes, passengers, a bit crazy". The brand stays,
carried by the tower instead of a big wordmark.

## Approaches
- **Isometric SVG, animated in the browser (picked by the owner).** Light, crisp, easy to make busy; a still
  picture with reduced motion.
- 3D in Three.js, reusing `services/Tower3D.tsx`: most impressive, heaviest, passengers unreadable at that size.
- Dot-matrix like the site grid and preloader: on-brand, but people and vehicles turn to mush.

## Goals
- Tower in the bottom-left corner, Flyndev's orange wing mark painted on the cab (owner's ask), beacon blinking,
  radar turning. The small Flyndev wordmark sits on the terminal roof sign (my call).
- A diagonal runway with a dashed centreline. On a loop: one plane lands, one taxis to the gate, one takes off.
- Terminal with a jet bridge on the right. Tiny passengers walk out and board; a baggage cart and fuel truck drive.
- A few "crazy" moments on a long cycle (my proposals): a late passenger running after a plane, a windsock flipping
  in a gust, a bird crossing the approach.
- Small interactions on mouse and touch: tap a plane and it leaves early; hover or tap the tower for a radio line
  ("FD 104, cleared for takeoff"). The site cursor locks onto both.
- "Back to gate" keeps working: its plane starts from this runway.

## Look and constraints
- Site style, not cartoon: thin ink lines, white and cool-grey fills, orange as the only accent (tokens in
  `tailwind.config.ts` / `globals.css`). No new colours.
- Animate `transform` and `opacity` only. Animation pauses when the footer is off screen.
- Reduced motion: one still frame. JavaScript off: the still frame too.
- The band gets taller so people read at phone size: from `clamp(96px, 17vw, 270px)` to roughly
  `clamp(200px, 30vw, 380px)` (my call, to confirm on the still).
- Three.js is no longer loaded in the footer, so the page gets lighter.

## Non-goals and anti-goals
- No sound, no 3D. No new copy beyond the radio lines.
- Failure even if it works: cluttered, childish, slow on a phone, or hiding the footer links above it.

## Order of work
1. A still frame of the scene, sent for the owner's look approval before anything moves.
2. Then the motion, the interactions and the checks (phone, tablet, desktop, reduced motion, JS off), pushed to preview.

## Left to the builder
Exact timings, paths, the number of passengers and vehicles, and the radio lines.

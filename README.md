# Flyndev

The full home page for **flyndev.com**, built from the Figma draft. A light, flight-deck themed studio
site: a dotted globe hero, a live air-traffic radar for the services, boarding-pass projects, a
flight-plan process map, the Hangar client portal, a pre-flight checklist and FD Radio testimonials.

- **Stack:** Next.js 16 (App Router) + TypeScript + Tailwind CSS 3.
- **Output:** fully static (`output: "export"`), written to `out/`.
- **Node:** 20.9 or newer (`.nvmrc` pins 22).

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000
```

| Command             | What it does                 |
| ------------------- | ---------------------------- |
| `npm run dev`       | Dev server                   |
| `npm run build`     | Static export into `out/`    |
| `npm run lint`      | ESLint                       |
| `npm run typecheck` | TypeScript check             |

## Where things live

| Path                        | What it is                                                     |
| --------------------------- | -------------------------------------------------------------- |
| `src/app/page.tsx`          | The home page, section by section                              |
| `src/components/`           | One component per section (Hero, WhatWeFly, Projects, ...)     |
| `src/data/services.ts`      | The six services shown on the radar, with their descriptions   |
| `src/data/globe-dots.json`  | Dot positions for the hero globe, taken from the Figma file    |
| `tailwind.config.ts`        | Colours, fonts and animations                                  |

## Still to replace

- Contact email (`src/components/Footer.tsx`).
- The two "Sample" flights in `src/components/Projects.tsx`.
- The placeholder voice notes in `src/components/Testimonials.tsx`.

# Victory Always Academy — Premium Cinematic Experience

A refined, editorial website for **Victory Always Academy**, C.B.D. Belapur, Navi Mumbai.
Designed as a calm, premium journey — like a choreographed camera moving through a luxury
editorial environment. Native, intuitive scrolling with restrained, professionally timed motion.

## The journey

1. **Cinematic Intro** — a brief burgundy title card that lifts away
2. **Hero** — spacious composition; the headline drifts up and the classroom photo slowly
   scales 100% → 108% as you scroll (a gentle dolly move), with the VA emblem anchored
3. **Academy Story** — layered photographs with realistic depth (foreground/background at
   different speeds) beside a natural text reveal and three guiding pillars
4. **Learning Experience** — a vertical Learn → Practice → Improve → Perform → Achieve path
5. **Courses** — seven premium cards stacked vertically, entering with a controlled stagger
   and realistic shadow depth (no horizontal scrolling)
6. **Achievements** — a deep-burgundy editorial stage: animated stats and photographs
   revealed with smooth clip masks and subtle parallax
7. **Gallery** — an asymmetric masonry of academy moments with gentle scale-ins and quiet hovers
8. **Contact** — visit / call card with directions and one-tap enquiry

## Design system

**Palette** (cohesive, ivory-dominant):

| Role | Colour |
| --- | --- |
| Warm Ivory (dominant) | `#F5F0E8` |
| Soft White | `#FFFCF7` |
| Deep Burgundy (depth & branding) | `#5B1724` |
| Rich Crimson (selective impact) | `#8F2635` |
| Muted Rose (elegant accent) | `#C58F91` |
| Charcoal (readable type) | `#292522` |
| Muted Gold (sparing details) | `#B79A67` |

**Typography** — Fraunces (luxury editorial serif) for display, Space Grotesk for labels/UI,
DM Sans for body text. All fonts vendored locally.

**Motion** — one unified system: hovers 180–280ms, buttons 200–300ms, text reveals
600–900ms, section reveals ~1000ms, all with soft ease-out curves. No pinning, no
scroll-jacking, no horizontal scrolling, no 3D rotations — the camera concept keeps
scroll completely native.

## Tech

- **GSAP + ScrollTrigger** — cinematic scrub timelines, masked reveals, parallax
- **Lenis** — gentle, non-hijacking smooth scroll synced to ScrollTrigger
- **Custom SplitText** — character/word splitting without a plugin
- **CSS** — clip-path masks, layered transforms, film-grain ambience

All libraries and fonts are **vendored locally** (`vendor/`, `fonts/`) — zero external
runtime requests, so the site loads fast and works offline.

## Run locally

Dependency-free static site. Serve the repository directory:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Then open `http://localhost:4173`.

## Project structure

```text
.
├── assets/       # academy photographs (classroom + achievements)
├── fonts/        # vendored Fraunces, Space Grotesk, DM Sans (woff2)
├── vendor/       # vendored GSAP, ScrollTrigger, Lenis
├── index.html    # page structure & narrative
├── style.css     # colour system, typography, motion tokens, layout
└── script.js     # cinematic camera scroll engine, SplitText, cursor, nav
```

## Accessibility & performance

- `prefers-reduced-motion` fully respected (decorative animation disabled)
- Custom cursor automatically disabled on touch devices
- Semantic landmarks, skip link, visible focus states, graceful no-JS/no-library fallback
- Local fonts & libraries only — no render-blocking external requests

## Academy details

**Victory Always Academy**<br>
A-1/2/26 & 27, C.B.D. Belapur, Sector 2, Maharashtra – 400614<br>
Phone: [087790 03486](tel:+918779003486)

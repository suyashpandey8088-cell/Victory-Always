# Victory Always Academy — Extreme Immersive Scroll Experience

A cinematic, scroll-driven digital experience for **Victory Always Academy**, C.B.D. Belapur, Navi Mumbai.
Built as an award-winning, Awwwards-style creative website where every scroll reveals a new visual dimension.

## Experience

- **Cinematic intro** — animated red-and-white "video" intro with branded mark, scan lines and grain
- **Immersive hero** — "VICTORY IS NOT A DESTINATION. IT'S A MINDSET." with oversized split typography, letters that scatter on scroll, a floating 3D emblem, orbiting red ribbons and educational graphics, ivory→crimson background shift and depth-of-field
- **Pinned cinematic sections**
  - *The Journey of Learning* — a 3D-inspired staircase whose camera rises as milestones reveal, plus belief pillars and animated stats
  - *Courses in Motion* — a pinned horizontal course showcase with 3D-rotating cards and an expanding active card
  - *The Power of Potential* — pinned kinetic typography: DISCOVER. LEARN. EVOLVE. CONQUER.
  - *The Victory Wall* — a dynamic collage of academy imagery and student reviews emerging from different depths
- **Art-directed transitions** — expanding red circle, flowing ribbon, image zoom-through wipe, torn-paper editorial, giant letter clip mask
- **Extreme parallax depth** — multilayer backgrounds, large type, floating shapes, mouse-responsive movement and scroll-velocity reactions
- **Three.js 3D moments** — a floating faceted emblem (hero), an abstract red-and-white geometric cluster (potential) and a giant rotating victory emblem (finale), driven by scroll, mouse and velocity
- **Kinetic typography** — custom SplitText (chars/words), masked reveals, scroll-linked scale, vertical marquee strips
- **Scroll-velocity reactions** — headlines stretch, marquees accelerate, ambient graphics breathe on fast scroll
- **Interactive cursor** — contextual labels (EXPLORE / VIEW / DISCOVER), magnetic CTAs (desktop only, disabled on touch)
- **Evolving background palette** — ivory → crimson → warm → electric orange → deep crimson → soft pink → burgundy → crimson
- **Grand finale** — "YOUR STORY. YOUR POTENTIAL. YOUR VICTORY." with converging symbols, a giant logo and a "BEGIN YOUR VICTORY" CTA
- **Accessible & responsive** — `prefers-reduced-motion` support, simplified mobile layouts, semantic landmarks, keyboard focus styles and graceful no-library fallback

## Tech

- **GSAP** + **ScrollTrigger** — scrubbed timelines, pinning, parallax
- **Lenis** — weighted smooth scrolling
- **Three.js** — 3D scenes (loaded as an ES module via import map)
- **Custom SplitText** — character/word splitting without a plugin
- **CSS** — clip-path, 3D transforms, SVG animation

All third-party libraries and fonts are **vendored locally** under `vendor/` and `fonts/` — there are no external runtime dependencies, so the experience loads fast and works offline.

## Run locally

This is a dependency-free static website. Serve the repository directory with any local web server:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
```

Then open `http://localhost:4173`.

## Project structure

```text
.
├── assets/            # academy photos (classroom + achievements)
├── fonts/             # vendored Anton, Space Grotesk, DM Sans (woff2)
├── vendor/            # vendored GSAP, ScrollTrigger, Lenis, Three.js
├── index.html         # immersive section structure
├── style.css          # full visual system
├── script.js          # scroll engine: Lenis, GSAP, SplitText, cursor, sections
└── three-scenes.js    # Three.js 3D scenes (ES module)
```

## Academy details

**Victory Always Academy**<br>
A-1/2/26 & 27, C.B.D. Belapur, Sector 2, Maharashtra – 400614<br>
Phone: [087790 03486](tel:+918779003486)

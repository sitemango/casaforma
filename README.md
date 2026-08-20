# Casa Forma

> *Designed to be lived in.*

A digital architectural experience for a fictional luxury architecture & interior
design studio — **Casa Forma**. The site is built to feel less like a portfolio and
more like spending five quiet minutes inside a beautifully designed home: slow,
warm, editorial, and calm.

This is a static, dependency-light build — vanilla HTML, CSS and JavaScript, with
**GSAP + ScrollTrigger** and **Lenis** for the smooth, sunlight-paced motion. No
frameworks, no heavy WebGL.

---

## Experience

- **Hero** — a sunlit residence at dawn: a slow Ken-Burns drift on the photograph,
  floating dust motes (canvas), a light shaft that breathes, sheer curtain streaks,
  and reading veils. No logo animation — the architecture leads.
- **Statements** — full-screen editorial type (`Designed to be lived.`, `Where light
  becomes architecture.`, `Space is the luxury.`) revealed word by word.
- **The Residence** — seven rooms (Living, Kitchen, Bedroom, Courtyard, Bath, Studio,
  Garden) revealed with a page-turn wipe and slow parallax, like turning the page of
  an architecture magazine.
- **Materials** — six surfaces (Italian Travertine, European Oak, Cast Concrete,
  Hand-Finished Plaster, Natural Linen, Brushed Brass). Hover or tap to draw thin
  architectural guide-lines and reveal tiny editorial annotations. Three are
  photographs; Plaster, Linen and Brass are crafted entirely in CSS / SVG.
- **Gallery** — a flowing, overlapping exhibition with varied proportions, not a grid.
- **Case Study** — an editorial deep-dive: floor plan (SVG), material palette,
  daylight study, and a wall-section construction detail.
- **Studio** — a personal story, principles, a portrait and a hand sketch.
- **Contact** — an architect's desk: a CSS-rendered oak surface, stationery and a
  minimal underline-only form.

## Atmosphere

A persistent **ambient light field** sits over the page: a soft wash whose colour
drifts with scroll position (morning → noon → evening → dusk) and a glow that follows
the cursor. A fine **paper / film grain** overlays everything. Together they make the
light feel alive and the page never empty, while staying almost imperceptible.

A quiet **brass cursor** breathes on precise pointers and is hidden on touch.

## Interaction

Lenis drives buttery smooth scrolling; GSAP/ScrollTrigger orchestrate the reveals and
parallax. Mouse movement shifts perspective gently (light, curtains, typography,
depth). Everything is `transform` / `opacity` based, the dust canvas pauses off-screen,
and `prefers-reduced-motion` is fully respected (motion is disabled and content is
shown statically).

## Palette

Warm off-white, soft concrete, natural oak, travertine, warm beige, stone grey, deep
charcoal, muted black — with tiny brass accents. No pure white, no harsh black, no
colourful gradients. See `css/tokens.css`.

## Type

*Cormorant Garamond* (editorial display) paired with *Jost* (quiet, architectural
labels), loaded from Google Fonts.

## Structure

```
index.html
css/  tokens.css · reset.css · base.css · ui.css · sections.css
js/   main.js
images/  10 photographic interiors & material studies
```

## Run

It is a static site — serve the directory with any static server:

```bash
python3 -m http.server 8077
# open http://localhost:8077
```

GSAP, ScrollTrigger and Lenis load from CDN; if any fail to load the page degrades
gracefully (native scroll, static content).

---

*Crafted with light.*

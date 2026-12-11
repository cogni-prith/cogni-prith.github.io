# Architecture

## Shape of the site

A static site: every page is HTML generated at build time, so research content is in the markup, readable by search engines and screen readers, and works with JavaScript turned off. JavaScript is used for three things only: the live figure on the home page, the two Lab experiments, and the BibTeX copy button. No page ships more than about 6 KB of compressed script.

```
src/
  content/            what the site says (edit these)
    research/*.mdx    case studies, Markdown with figures
    *.yaml            publications, positions, shorter work, questions
  content.config.ts   schemas for the above; a missing field fails the build
  data/
    site.ts           identity, links, navigation
    figures/          numbers behind the data figures, with sources in comments
  lib/                pure TypeScript, runs both at build time and in the browser
    field.ts          the calibration target and the three measuring methods
    bullwhip.ts       the four-tier supply-chain model
    bullwhip-chart.ts chart geometry shared by server and browser
    sliders.ts        slider-to-parameter mapping for the Agreement experiment
    rng.ts            seeded random numbers, so server and browser draw the same thing
    url.ts, format.ts helpers
  scripts/            browser-only code: canvas drawing and the Lab controls
  components/         layout pieces, figures, Lab previews
  layouts/Base.astro  the HTML shell: metadata, fonts, header, footer
  pages/              one file per route
  styles/             tokens and shared styles
```

## Content model

Content is separated from presentation through Astro content collections. Each collection has a Zod schema in `src/content.config.ts`, so the build refuses an entry with a misspelt status or a missing contribution statement instead of publishing it. See `CONTENT-GUIDE.md` for the fields.

Research case studies are MDX, so a page can place a figure component between paragraphs. Data figures read their numbers from `src/data/figures/*.ts`, where each file names the table or section the numbers came from.

## The calibration field

`src/lib/field.ts` defines a Siemens star and three measuring methods that fail differently:

- **A** reads the star through a Gaussian blur. The blur is computed analytically: the star is a square wave in angle, each odd harmonic of its Fourier series is attenuated by `exp(-½(k·n·σ/r)²)`, and four harmonics are summed.
- **B** reads the exact star with additive Gaussian noise.
- **C** reads the exact star at a randomly displaced position.

A cell is marked when at least *k* methods agree. An optional shared error term is added to all three at once. The same module provides precision and recall against the star and a permutation test (shuffling which cells two of the methods marked while keeping their counts), the test used in AjamiMorph.

The home page renders the agreed marks at build time as one compact SVG path, so the figure exists without JavaScript. The browser then draws the same field on a canvas, re-measures a few percent of cells per frame, rotates the star once every five minutes, and draws a magnifying loupe that shows each method's reading. Drawing is batched into one `Path2D` per colour, which keeps a frame under a few milliseconds.

Rendering stops when the figure is off screen (IntersectionObserver) or the tab is hidden, runs at about 30 frames a second, and caps the device pixel ratio at 2. With reduced motion, the figure is drawn once and redrawn only when the visitor moves the loupe.

## The bullwhip model

`src/lib/bullwhip.ts` simulates four tiers that forecast demand by exponential smoothing and order up to (lead time + 1) periods of forecast demand, with non-negative orders. The page renders the default run at build time; the script re-simulates on every input. Variance ratios are computed after a ten-period warm-up.

## Dependencies, and why each is there

| Package | Why |
|---|---|
| `astro` | Static generation, content collections with schemas, built-in font handling with metric-matched fallbacks, zero JavaScript by default |
| `@astrojs/mdx` | Figures inside case studies |
| `@astrojs/sitemap` | `sitemap-index.xml` for search engines |
| `@fontsource-variable/*` | Self-hosted, open-licensed fonts; no requests to third-party font services |
| `@astrojs/check`, `typescript` (dev) | Type-checks pages and scripts before every build |

Considered and left out: React and React Three Fiber (no 3D content, and the figures need no component framework), Three.js and GLSL (the figure is a 2D mark field; a canvas is enough and falls back cleanly), GSAP and Lenis (motion is limited to one entrance and direct feedback, which CSS and `requestAnimationFrame` cover; smooth-scroll libraries tend to hurt accessibility), D3 (charts are drawn as SVG at build time, so they need no runtime library), Tailwind (a small design system in plain CSS is easier to read and keeps markup clean).

## Performance decisions

- Fonts are self-hosted and subset to Latin. Extended Latin loads only on pages that need it (for example ā in "Pāṇini"); for Newsreader that file is a further subset, rebuilt with `pyftsubset newsreader-latin-ext-opsz-normal.woff2 --unicodes="U+0100-017F,U+0300-0304,U+0306-0308,U+0323,U+0331" --flavor=woff2 --layout-features='*'` and kept in `src/assets/fonts/`. Italics use the smaller file without optical sizes. Only the two upright Latin files are preloaded. Astro generates fallback faces with adjusted metrics, so swapping fonts does not shift the layout.
- Newsreader has no precomposed letters with a dot below (ṇ, ṛ, ṣ). Those few characters fall back to a system serif. Writing them as a base letter plus a combining dot would not help here, because the base letter and the mark live in different font files.
- Figures are SVG generated at build time. The only canvas work happens in the hero and the Agreement experiment.
- Page transitions use the browser's native cross-document View Transitions, which cost nothing where unsupported.
- No analytics, no third-party scripts, no images except the social preview.

## Accessibility decisions

- Every figure has a text equivalent: an accessible name and description, a hidden data table, or a visible "Show the numbers" table.
- The interactive figures are keyboard operable (arrow keys move the loupe, Escape closes it) and announce their instructions through `aria-describedby`.
- The Lab controls are native inputs with visible labels and current values.
- Motion respects `prefers-reduced-motion`, and the site works without JavaScript.

## Adding a page

Create a file in `src/pages/`, wrap it in `Base.astro`, and link internal pages through `href()` from `src/lib/url.ts`. In MDX use the `A` component for internal links. Both add the base path, which matters if the site is ever served from a project repository.

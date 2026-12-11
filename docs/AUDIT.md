# Audit

Measured on 11 December 2026 against the production build (`npm run build`), served locally with gzip compression. Lighthouse 13.8 and axe-core 4.14 in headless Chrome. Mobile Lighthouse runs use its default simulated throttling (slow 4G, 4× CPU slowdown).

## Lighthouse

| Mode | Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS | Transfer |
|---|---|---|---|---|---|---|---|---|---|---|
| mobile | `/` | 100 | 100 | 100 | 100 | 0.9 s | 0.9 s | 90 ms | 0 | 332 KB |
| desktop | `/` | 100 | 100 | 100 | 100 | 0.3 s | 0.3 s | 0 ms | 0 | 332 KB |
| mobile | `/research/` | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 250 KB |
| mobile | `/research/ajamimorph/` | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 205 KB |
| mobile | `/research/healgap/` | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 206 KB |
| mobile | `/publications/` | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 266 KB |
| mobile | `/about/` | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 10 ms | 0 | 185 KB |
| mobile | `/lab/agreement/` | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 211 KB |
| mobile | `/lab/bullwhip/` | 100 | 100 | 100 | 100 | 0.8 s | 0.8 s | 0 ms | 0 | 208 KB |
| desktop | `/research/healgap/` | 100 | 100 | 100 | 100 | 0.2 s | 0.2 s | 0 ms | 0 | 206 KB |
| desktop | `/lab/agreement/` | 100 | 100 | 100 | 100 | 0.2 s | 0.2 s | 0 ms | 0 | 211 KB |

Targets from the brief (performance ≥ 90, accessibility ≥ 95, SEO ≥ 95, LCP < 2.5 s, CLS < 0.1) are met on every audited page. INP needs real visitors to measure; total blocking time stayed at or under 90 ms, and the heaviest interaction (a Lab slider) recomputes and redraws in a single animation frame. Lighthouse scores vary by a few points between runs and machines; these are single runs.

Most of each page's weight is fonts. The figures are SVG generated at build time; no page ships more than about 6 KB of compressed JavaScript.

## Accessibility

- **axe-core**, WCAG 2.0, 2.1 and 2.2 A and AA rules plus best practices, all 12 pages at 1440 px and 390 px: **0 violations**. Two issues found on the first pass were fixed: secondary text below 4.5:1 contrast on the research page, and an empty table header in the Agreement experiment. A heading-order issue (chart panel titles as `h4` under an `h2`) was found by Lighthouse and fixed.
- **Keyboard**: the skip link is the first stop; focus then moves through the name, navigation, hero links and the figure. On the figure, arrow keys move the loupe, Escape closes it, and the caption reading updates. Focus rings are visible on every interactive element.
- **Reduced motion**: with `prefers-reduced-motion: reduce`, the star is drawn complete on the first frame without rotation or shimmer, and the hero text appears without the rise.
- **No JavaScript**: every page renders. The home figure falls back to a build-time SVG of the same star; the Bullwhip page shows the default run; data tables remain available.
- **Text equivalents**: the AjamiMorph figure carries a hidden data table, the healgap figure a visible "Show the numbers" table and per-panel labels, and the illustrations have titles and descriptions.
- Not done: testing with a real screen reader (NVDA, VoiceOver). Worth doing once before sharing widely.

## Rendering

Screenshots of all 12 pages at 1920, 1440, 1024, 768 and 390 px (60 renders) were inspected. No horizontal overflow and no console errors at any width. Issues found and fixed during inspection:

- A visually hidden data table widened the mobile page by 380 px; it is now clipped inside its container.
- The sans face was silently falling back to Arial because the Latin and extended-Latin faces declared different weight ranges; they now share descriptors and the Latin file is preloaded explicitly.
- Atkinson Hyperlegible Next's slashed zero made dates in running text look broken; the sans role moved to Schibsted Grotesk.
- At 1024 px everything had collapsed to one column; the breakpoint moved to 896 px so tablets in landscape keep the two-column layouts.
- The loupe readout overlapped the figure on phones; it now lives in the caption, with reserved height so it causes no layout shift.
- Chart panels with longer descriptions sat lower than their neighbours; panels now share rows through CSS subgrid.
- The loupe's three-bar glyphs were too small to read at normal pixel density; the loupe now magnifies the cells under it 2.4 times.

## Links

- Internal: every `href` and `src` in the build resolves to a file, and every fragment to an `id` (script over `dist/`).
- External: GitHub repositories and branches confirmed with `git ls-remote`; the DiffEqFlux.jl pull request, the ACL Anthology page and the Hugging Face dataset and adapters were fetched and confirmed public.
- Base path: a build with `BASE_PATH=/portfolio` was checked; every root-relative URL, font URL, canonical link and the sitemap carried the prefix.

## Content checks

- The build was searched for names, institutions and identifiers that are not cleared for publication (see the private review file delivered alongside the code). None appear.
- No em dashes in site copy.
- Every data figure names its source; every illustration says it is not data; live figures say they are synthetic.

## Quality assessment

Scored against the brief's weights. Scores are judgements, with the evidence and the weaknesses stated.

| Dimension | Weight | Score | Evidence | Weaknesses |
|---|---:|---:|---|---|
| Visual originality and art direction | 20% | 8 | The identity comes from the work itself: a calibration target, agreement between instruments, and provenance stamps. Avoids every pattern on the brief's prohibited list. | Page compositions outside the hero are conventional editorial layouts. No photography. |
| Research credibility and factual accuracy | 20% | 9 | Each claim traced to a paper, repository, report or CV line; venue stated precisely; contribution stated per project; unpublished and unconfirmed work held back. | Several items still need the owner's confirmation (titles, a collaborator's surname, wording of contributions). |
| Motion design and interaction | 15% | 7 | One orchestrated entrance tied to the concept, a magnifying loupe, two working experiments with live statistics and a permutation test. | Deliberately little scroll-driven motion; visitors expecting a cinematic scroll will find a quieter site. |
| Typography and composition | 10% | 8 | Three type roles with a clear rule; long-form measure around 65 characters; optical sizes used at display sizes. | A few transliterated letters (ṇ, ṛ) fall back to a system serif. Generous whitespace can feel sparse at 1920 px. |
| Scientific visualisation | 10% | 9 | UpSet plot from the paper's tables with arithmetic cross-checked; small multiples with 95% intervals from the report; synthetic experiments that compute real statistics. | Lab experiments are illustrative models, not research tools. |
| Performance | 10% | 10 | Lighthouse 100 on every audited page; mobile LCP under 1 s; no third-party requests. | |
| Mobile experience | 5% | 8 | Designed stacking order, touch loupe that moves on its own, no overflow, large tap targets. | On phones the Lab controls sit below the figure, so changing a slider means scrolling back up to see the effect. |
| Accessibility | 5% | 9 | axe 0 violations, keyboard-operable figures, reduced-motion and no-JavaScript paths. | Not yet tested with a screen reader. |
| Code quality and maintainability | 5% | 9 | Typed content schemas, clean `astro check`, model code shared between build and browser, documented. | No unit tests for the field and bullwhip models. |
| **Weighted total** | | **84.5 / 100** | | |

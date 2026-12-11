# Design system

The tokens live in `src/styles/global.css`. This file explains them and the rules for using them.

## Colour

Light pages use a cool silver ground with graphite ink. The Lab uses a dark "instrument chamber" (`data-env="chamber"` on any element switches its subtree). Blue carries data and links; red appears only where something disagrees, failed, or is wrong.

| Token | Value | Use | Contrast on its ground |
|---|---|---|---|
| `--silver` | `#ebece9` | Page | |
| `--silver-2` | `#e0e2de` | Raised plates, loupe | |
| `--rule` | `#bfc3bf` | Hairlines, faint marks | decorative |
| `--graphite` | `#1d1f22` | Text, agreed marks | 13.9:1 |
| `--graphite-2` | `#4d535a` | Secondary text | 6.6:1 |
| `--graphite-3` | `#70767d` | Large text and strokes only | 3.9:1 |
| `--blue` | `#2b5677` | Links, data series | 6.6:1 |
| `--blue-2`, `--blue-3` | `#5e7f99`, `#9bb2c4` | Secondary data, bars | decorative |
| `--signal` | `#a8382b` | Disagreement, error, true hack rate | 5.4:1 |
| `--obsidian` | `#0d1318` | Lab ground | |
| `--frost` | `#e2e5e3` | Lab text | 14.7:1 |
| `--frost-2` | `#a3adb5` | Lab secondary text | 8.2:1 |
| `--frost-blue` | `#8fb3d1` | Lab links and data | 8.5:1 |
| `--frost-signal` | `#e07a63` | Lab disagreement and error | 6.3:1 |

Ratios are WCAG 2.2 contrast against `--silver` or `--obsidian`, computed from the hex values. Components never use the raw values. They use role tokens (`--bg`, `--ink`, `--ink-2`, `--accent`, `--data`, `--error`, `--line`), which the chamber environment remaps.

## Type

| Role | Face | Where |
|---|---|---|
| Ideas and narrative | Newsreader (variable, optical sizes 6 to 72) | Headings, body text, questions |
| Facts and interface | Schibsted Grotesk | Navigation, metadata, captions, controls, status |
| Numbers in figures | Atkinson Hyperlegible Mono | Axis ticks, counts, BibTeX, Lab readouts |

The split is deliberate: a claim is set in the serif, the evidence about it in the sans or mono. Monospace never sets running sentences.

Scale (fluid between 390 px and 1440 px):

| Token | Size | Use |
|---|---|---|
| `--step--2` | 13 px | Provenance, small captions |
| `--step--1` | 15 px | Interface, metadata |
| `--step-0` | 17 to 19 px | Body |
| `--step-1` | 19 to 22 px | Lede, questions |
| `--step-2` | 22 to 30 px | Subheads, featured questions |
| `--step-3` | 28 to 44 px | Section titles |
| `--step-4` | 38 to 72 px | Page titles |
| `--step-5` | 52 to 124 px | The name on the home page |

Body text runs at 1.58 line height with a measure of about 34 em (roughly 65 characters). Display sizes use light weights (300 to 350) and slight negative tracking. Text is left aligned throughout; headings use `text-wrap: balance`, paragraphs `pretty`.

## Layout

A 12-column grid (`.grid`) inside `.wrap`, which caps the content at 92 rem with fluid side margins. Pages are asymmetric: a narrow column carries labels or metadata, a wider one carries the reading. Case studies set prose in columns 3 to 9 and let figures widen to columns 2 to 11. Below 56 rem everything stacks into one column, and the order puts text before figures.

There are no cards. Lists of work are separated by a single hairline, and only where the items are genuinely a list.

## Status and provenance

Two small devices carry meaning across the site:

- **Status** (`StatusLine`): Published and Completed have a filled square, Ongoing a half-filled one, Exploratory a dotted one, always followed by the word.
- **Provenance** (`Provenance`, inside every `Figure`): a filled square means published data, with its source linked; a dashed square means an illustration that is not data; a ring means something computed live in the browser from synthetic input.

Do not publish a figure without a provenance line.

## Motion

| Token | Duration | Job |
|---|---|---|
| `--t-feedback` | 120 ms | Hover and press feedback |
| `--t-ui` | 240 ms | Interface changes |
| `--t-section` | 600 ms | Section-level changes |
| `--t-converge` | 1400 ms | The home figure's entrance |

Easing: `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) for things arriving, `--ease-in-out` for things moving between states.

There is one orchestrated moment: on the home page the star is measured from the rim inward over 1.4 s while the lede, the affiliation line and the links rise in with a 120 to 140 ms stagger. The name is never animated, so it paints immediately. Everything else moves only in response to the visitor: the loupe, slider feedback, link underlines. Page changes use a 180 ms cross-fade where the browser supports view transitions.

With `prefers-reduced-motion: reduce`, durations collapse to zero, the star is drawn once without rotation or shimmer, and nothing rises in.

## Writing

- Plain, specific sentences. Say what was done and what was found, with numbers where they exist.
- No em dashes. Use commas, colons or separate sentences.
- No inflated adjectives and no unsupported titles.
- Say what is not known yet. "No results yet" is a complete status.
- Name collaborators the way they appear on the paper, and only with their agreement when the work is unpublished.

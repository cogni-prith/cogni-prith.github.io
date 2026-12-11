# prithwish-ghosh-site

Source for Prithwish Ghosh's research portfolio, published at https://cogni-prith.github.io.

It is a static site built with [Astro](https://astro.build). Content lives in plain files under `src/content`, so adding a paper or a project never means editing layout code. Every push to `main` builds the site and publishes it to GitHub Pages.

## Quick start

You need Node.js 22.23.4 or newer (Astro 7 requires it).

```bash
npm install
npm run dev        # http://localhost:4321, reloads as you edit
npm run build      # type-checks, then builds into dist/
npm run preview    # serves dist/ locally
```

## Where things are

| Path | What it holds |
|---|---|
| `src/content/research/*.mdx` | Research case studies, one file each |
| `src/content/publications.yaml` | Papers, reports and software contributions |
| `src/content/positions.yaml` | Research positions, education, communities |
| `src/content/work.yaml` | Shorter projects listed on the research page |
| `src/content/questions.yaml` | Open questions on the home page |
| `src/data/site.ts` | Name, email, profile links, navigation |
| `src/data/figures/` | Numbers behind the data figures, with their sources |
| `src/lib/` | The calibration field, the bullwhip model, helpers |
| `src/components/` | Layout pieces and figures |
| `src/pages/` | One file per route |
| `src/styles/` | Design tokens and shared styles |
| `public/` | Files copied as they are: favicon, social image, `.nojekyll` |
| `docs/` | Deployment, architecture, design system, content guide, audit |

## Documentation

- [docs/DEPLOY.md](docs/DEPLOY.md): publishing to GitHub Pages, step by step
- [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md): adding publications, projects and positions
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): how the code is organised and why
- [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md): colour, type, layout and motion rules
- [docs/CREATIVE-DIRECTION.md](docs/CREATIVE-DIRECTION.md): the three directions considered and the one chosen
- [docs/AUDIT.md](docs/AUDIT.md): measured performance, accessibility and the checks that were run

## Before you push

This repository is public, and so is everything in it. Keep review notes, drafts and anything not cleared for publication out of it. `.gitignore` already excludes folders named `private-review/` and `held-for-approval/`, but files dragged into GitHub's web uploader ignore `.gitignore`, so check what you upload.

## Licences

No licence has been chosen for the code yet; add a `LICENSE` file if you want others to reuse it. Fonts are used under the SIL Open Font License: Newsreader (Production Type), Schibsted Grotesk (Schibsted, Bakken & Bæck), Atkinson Hyperlegible Mono (Braille Institute of America), all through Fontsource. Figures built from published data name their source next to the figure.

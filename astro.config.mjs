// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

// GitHub Pages: the deploy workflow passes SITE_URL and BASE_PATH from
// actions/configure-pages, so the same code works for a user site
// (https://cogni-prith.github.io/) and a project site (/<repo>/).
const site = process.env.SITE_URL || 'https://cogni-prith.github.io';
const base = process.env.BASE_PATH || '/';

/** @param {string} file */
const fs = (file) => `./node_modules/@fontsource-variable/${file}`;
const LATIN =
  'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';
// Latin and latin-ext faces share descriptors so the browser treats them as one font,
// loading the extended file only when a page uses those characters. Base.astro preloads
// the first (Latin) file of each family.
const LATIN_EXT =
  'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF';

const NEWSREADER_EXT = 'U+0100-017F, U+0300-0304, U+0306-0308, U+0323, U+0331';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  integrations: [mdx(), sitemap()],
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Newsreader',
      cssVariable: '--font-serif',
      fallbacks: ['Georgia', 'serif'],
      options: {
        variants: [
          { src: [fs('newsreader/files/newsreader-latin-opsz-normal.woff2')], weight: '200 800', style: 'normal', display: 'swap', unicodeRange: [LATIN] },
          // Italics appear only at reading sizes, so the smaller file without optical sizes is enough.
          { src: [fs('newsreader/files/newsreader-latin-wght-italic.woff2')], weight: '200 800', style: 'italic', display: 'swap', unicodeRange: [LATIN] },
          // Extended Latin, subset to Latin Extended-A and the combining marks used in transliteration
          // (built with pyftsubset from Fontsource's latin-ext file; see docs/ARCHITECTURE.md).
          { src: ['./src/assets/fonts/newsreader-extended-subset-opsz-normal.woff2'], weight: '200 800', style: 'normal', display: 'swap', unicodeRange: [NEWSREADER_EXT] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Schibsted Grotesk',
      cssVariable: '--font-sans',
      fallbacks: ['Arial', 'sans-serif'],
      options: {
        variants: [
          { src: [fs('schibsted-grotesk/files/schibsted-grotesk-latin-wght-normal.woff2')], weight: '400 900', style: 'normal', display: 'swap', unicodeRange: [LATIN] },
          { src: [fs('schibsted-grotesk/files/schibsted-grotesk-latin-ext-wght-normal.woff2')], weight: '400 900', style: 'normal', display: 'swap', unicodeRange: [LATIN_EXT] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Atkinson Hyperlegible Mono',
      cssVariable: '--font-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          { src: [fs('atkinson-hyperlegible-mono/files/atkinson-hyperlegible-mono-latin-wght-normal.woff2')], weight: '200 800', style: 'normal', display: 'swap', unicodeRange: [LATIN] },
        ],
      },
    },
  ],
});

// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// Staging is a GitHub Pages project site, so every URL lives under /hotelrunwayinn/.
// The production domain is TBC (PROJECT_BRIEF.md §16.3); `site` changes only at production migration (§12).
// SITE_URL / SITE_BASE override both for a build published elsewhere (e.g. a separate public repository that hosts
// only the built site: docs/github-pages-deployment.md). Unset, the defaults below apply; the tests use them.
const STAGING_SITE = 'https://omc26.github.io';
const STAGING_BASE = '/hotelrunwayinn';

// Montserrat, self-hosted (src/assets/fonts/montserrat/README.md). Latin + latin-ext, upright + italic,
// one variable file per subset and style. Only the latin upright file is preloaded; the others are
// fetched only if a page actually uses their characters or style.
const MONTSERRAT = 'src/assets/fonts/montserrat';
const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
/** @type {(subset: string, style: 'normal' | 'italic', range: string) => any} */
const face = (subset, style, range) => ({
  src: [`./${MONTSERRAT}/montserrat-${subset}-wght-${style}.woff2`],
  weight: '100 900',
  style,
  unicodeRange: range.split(','),
});

export default defineConfig({
  site: process.env.SITE_URL || STAGING_SITE,
  base: process.env.SITE_BASE || STAGING_BASE,
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hi'],
    routing: { prefixDefaultLocale: false },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Montserrat',
      cssVariable: '--font-montserrat',
      // Generic family only: Astro derives a metric-matched local fallback from it, to limit layout shift.
      fallbacks: ['sans-serif'],
      display: 'swap',
      options: {
        variants: [
          face('latin', 'normal', LATIN),
          face('latin', 'italic', LATIN),
          face('latin-ext', 'normal', LATIN_EXT),
          face('latin-ext', 'italic', LATIN_EXT),
        ],
      },
    },
  ],
});

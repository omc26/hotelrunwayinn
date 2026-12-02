// @ts-check
import { defineConfig } from 'astro/config';

// POC configuration. Staging is a GitHub Pages project site, so every URL lives under /hotelrunwayinn/.
export default defineConfig({
  site: 'https://omc26.github.io',
  base: '/hotelrunwayinn',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'hi'],
    routing: { prefixDefaultLocale: false },
  },
});

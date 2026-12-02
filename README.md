# Hotel Runway Inn website

Static Astro site for Hotel Runway Inn, Babatpur, Varanasi. Requirements live in `PROJECT_BRIEF.md`; working
rules in `CLAUDE.md`.

## Commands

| Command | What it does |
|---|---|
| `npm ci` | Install (Node ≥ 22.23) |
| `npm run dev` | Local development server |
| `npm run build` | Staging build: checks, `astro build`, Pagefind index |
| `npm run build:phase2` | Staging build with Hindi enabled (Phase 2 testing only) |
| `npm run build:production` | Production build with the release gate (`docs/content-architecture.md`) |
| `npm run check:facts -- --list` | Fact registry status, with every Verify and TBC item |
| `npm run check:photos` | Photo library policy check |
| `npm test` | Unit tests, staging build, static audit, then both browser suites |
| `npm run test:unit` | Tokens, facts and photo policy (no build needed) |
| `npm run test:site` | Static audit of every built page |
| `npm run test:poc` / `test:poc:phase2` | Prototype behaviour checks (loader, search, video, navigation) |
| `npm run test:qa` | Responsive, keyboard, reduced motion, fallbacks, Pages paths, typography |

The browser suites use the pre-installed Playwright Chromium. Page-specific test inputs (routes, search
terms) live in `tests/fixtures.cjs`.

## Where things are

| Path | Contents |
|---|---|
| `src/site/navigation.ts` | The seven pages and three legal pages, with their permanent URLs |
| `src/components/` | Site header, Book a Stay, menu, footer, `<Fact>`, `<Tbc>` |
| `src/layouts/` | `BaseLayout` (every page) and `ShellPage` (real URLs whose content is TBC) |
| `src/styles/` | Design tokens and layered CSS (`docs/design-system.md`) |
| `src/facts/` | Fact registry and publishing gate (`docs/content-architecture.md`) |
| `src/photos/`, `src/assets/photos/` | Photography policy code and the photo library |
| `src/assets/brand/` | Logo master (never modified) |
| `src/assets/fonts/montserrat/` | Self-hosted Montserrat and its licence |
| `scripts/` | Build-time checks and logo derivatives |
| `tests/` | Unit, static and browser test suites |

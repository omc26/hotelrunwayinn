# Montserrat (self-hosted)

The mandated Latin typeface for Hotel Runway Inn (`PROJECT_BRIEF.md` §2). These files are served from the
site itself. No request ever goes to Google Fonts or any other font CDN (brief §11: third-party embeds,
fonts included, must not send visitor data).

| | |
|---|---|
| Family | Montserrat, variable `wght` axis 100–900 |
| Upstream | Google Fonts `v31` (<https://github.com/google/fonts>), designed by The Montserrat Project Authors |
| Packaged by | Fontsource, `@fontsource-variable/montserrat@5.3.0` (copied from the npm tarball; not a project dependency) |
| Licence | SIL Open Font License 1.1, see `OFL.txt` (copied unchanged from the package) |
| Wired up in | `astro.config.mjs` (`fonts`, local provider) |

## Files

Only the subsets the site needs. The browser downloads a face only when a character in its
`unicode-range` appears in that style, so the italic and latin-ext files cost nothing until they are used.

| File | Subset | Why | sha256 |
|---|---|---|---|
| `montserrat-latin-wght-normal.woff2` | latin | All English text. The only preloaded file. | `06b16db7a969135d48d38c49183be7fb88d4452e2a3011957c7851941f4e4879` |
| `montserrat-latin-wght-italic.woff2` | latin | Real italics, so the browser never fakes a slanted face | `0eb22e3d769a66a92dbd82e3aefa5740e5bc21afa4485f62f92b22656d49182a` |
| `montserrat-latin-ext-wght-normal.woff2` | latin-ext | Contains the Indian rupee sign ₹ (U+20B9), needed for approved menu prices (brief §6 Dine) | `54d9a78b7ff60b689ad9f3017ffac8547b5d871afec733f6c1c3ae36577ee504` |
| `montserrat-latin-ext-wght-italic.woff2` | latin-ext | Italic counterpart | `9f7c3dc0c1fdbc8b09d53d1beb4aca048a5aff376ac5423878e03e83e89a7fe8` |

Cyrillic and Vietnamese subsets are deliberately omitted.

Montserrat has no Devanagari glyphs. The Hindi companion font is **TBC** (brief §16.4, Phase 2) and is
chosen only after visual testing against Montserrat.

## Updating

Replace the files from a newer Fontsource or Google Fonts release, update the table above, and keep
`OFL.txt` alongside. Never edit or re-subset the font binaries by hand.

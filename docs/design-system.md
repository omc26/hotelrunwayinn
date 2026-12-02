# RI design system

How Hotel Runway Inn pages are styled. The values live in `src/styles/tokens.css`; this document
explains them. Authority (CLAUDE.md §2): owner decisions, then `PROJECT_BRIEF.md`, then `apple-design`
(primary design reference), then the other skills. Montserrat replaces Apple's system font (mandated), with
Apple's tracking, leading and hierarchy discipline applied to it.

## Principles

- **Restraint.** Charcoal, champagne gold and white, generous space, one clear focal point per view. Imagery
  carries the emotion; the interface stays quiet.
- **Hierarchy from size, weight and leading together**, never size alone (apple-design §15).
- **Every value is a token.** No literal colours, and no one-off sizes or timings in components. If a value is
  missing, add a token with a reason rather than a literal.
- **Accessibility is part of the design**: WCAG 2.2 AA contrast, 44×44px targets, visible focus, hover only on
  fine pointers, and every motion has a reduced-motion equivalent.

## Stylesheet architecture

`src/styles/global.css` imports, in cascade-layer order (later layers win, whatever the selector specificity):

| Layer | File | Contains |
|---|---|---|
| (none) | `tokens.css` | Custom properties on `:root` and their media-query overrides |
| `base` | `base.css` | Reset, document typography, heading defaults, focus ring |
| `layout` | `layout.css` | Composable layout primitives |
| `components` | `components.css` | Site chrome and component styles |
| `utilities` | `utilities.css` | Single-purpose classes (`.visually-hidden`, `.text-*`) |
| `script` | `base.css` (end) | Devanagari rules that must beat every component (Phase 2) |

Unlayered CSS (the inline `<noscript>` menu fallback in `BaseLayout.astro`) wins over all layers by design.

## Colour

| Token | Value | Status | Use |
|---|---|---|---|
| `--ri-charcoal` | `#2B2A28` | **Approved** | Loader background (matches the logo), text on gold |
| `--ri-gold` | `#D7B56D` | **Approved** | Loading indicator, active navigation underline, accents |
| `--ri-white` | `#FFFFFF` | **Approved** | Text on charcoal or black, focus ring |
| `--provisional-*` | the POC greys and alpha values | **Not approved** | Page background, body and secondary text, menu overlay, lines, scrims (see below) |

Components use the **semantic** `--color-*` tokens only (for example `--color-text` or `--color-accent`),
never the primitives. Each semantic token points to an approved primitive where one exists; otherwise it
points to a provisional token whose value is unchanged from the proof of concept. When the owner approves a
colour, only the mapping in `tokens.css` changes.

**Provisional colours** (brief §16.5; red and further tokens are TBC). They are kept rather than replaced,
because choosing replacements is the owner's decision:

| Provisional token | Value | Semantic role |
|---|---|---|
| `--provisional-canvas` | `#111` | Page background |
| `--provisional-text` | `#f2f2f2` | Body text |
| `--provisional-muted` | `#b5b5b5` | Secondary text |
| `--provisional-raised` | `#1c1c1c` | Popover surface |
| `--provisional-black` | `#000` | Menu overlay (brief §4 asks for black; black is not a sampled token) |
| `--provisional-field` | `#151515` | Search field |
| `--provisional-preview-a/-b` | `#2b2b2b`, `#474747` | Menu preview placeholders (until real photos) |
| `--provisional-line-*`, `--provisional-hover` | white at 12–40% | Hairlines, borders, hover wash |
| `--provisional-scrim-*` | black at 35–55% | Legibility over imagery |
| `--provisional-gold-track` | gold at 14% | Loader ring track |

A production build fails while any provisional token is still used (`scripts/check-release.mjs`).

**Contrast** (WCAG 2.2, checked by `tests/unit/tokens.test.mjs`):

| Pair | Ratio | Result |
|---|---|---|
| White on charcoal | 14.3:1 | AA and AAA, any size |
| Gold on charcoal / charcoal on gold | 7.3:1 | AA and AAA, any size |
| Gold on white | 1.96:1 | **Never**: fails even for large text and non-text elements |

**Visitor preferences:** `prefers-contrast: more` makes secondary text full strength and lines solid;
`prefers-reduced-transparency: reduce` makes scrims solid. Both re-map existing tokens only.

## Typography

Montserrat (variable 100–900), self-hosted: `src/assets/fonts/montserrat/README.md`. Astro's Fonts API
generates the `@font-face` rules and a metric-matched Arial fallback (to limit layout shift), and
`SiteFonts.astro` preloads only the latin upright file. ₹ is covered by the latin-ext file.

**Weights by role** (brief §2): body 400 · navigation 500 · buttons 600 · headings 600 · display 700.
Tokens: `--weight-body`, `--weight-nav`, `--weight-button`, `--weight-heading`, `--weight-display`.

**Scale.** Each step is a set of size, leading and tracking. Tracking tightens and leading closes as size
grows; uppercase labels open up. Sizes are in rem (plus a vw term for headings), so they follow the
visitor's text size and zoom.

| Step | Size (320px → 1440px+) | Leading | Tracking | Default for | Class |
|---|---|---|---|---|---|
| display | 32 → 72px | 1.04 | −0.025em | hero headline | `.text-display` |
| title-1 | 28 → 52px | 1.1 | −0.02em | `h1` | `.text-title-1` |
| nav | 28 → 48px | 1.2 | −0.015em | menu links | — |
| title-2 | 26 → 40px | 1.15 | −0.015em | `h2` | `.text-title-2` |
| title-3 | 20 → 24px | 1.3 | −0.01em | `h3` | `.text-title-3` |
| lead | 18 → 21px | 1.5 | −0.005em | intro paragraphs | `.text-lead` |
| body | 16px | 1.6 | 0 | running text | `.text-body` |
| footnote | 14px | 1.5 | +0.005em | `small`, secondary | `.text-footnote` |
| caption | 13px | 1.45 | +0.01em | image captions, credits | `.text-caption` |
| label | 12px, uppercase | 1.4 | +0.08em | ENG indicator, eyebrows | `.text-label` |

- Use the heading level the document outline needs, and a `.text-*` class when the visual size should
  differ. Exactly one `h1` per page; never skip levels (tested in `tests/site.cjs`).
- Running text stays within `--measure` (65ch).
- `.tabular` gives aligned figures for prices, hours and phone numbers.
- **Devanagari (Phase 2):** no letter-spacing and no case transforms, line-height 1.75. The companion font is
  TBC (§16.4); until it is chosen, Devanagari glyphs come from the system font.

## Space and layout

- **Space scale** (4px grid, rem): `--space-3xs` 4 · `2xs` 8 · `xs` 12 · `s` 16 · `m` 24 · `l` 32 · `xl` 48 ·
  `2xl` 64 · `3xl` 96 · `4xl` 128. Section rhythm: `--space-section` (64 → 128px).
- **Breakpoints** (from the brief; they cannot be custom properties): 640px (tablet header), 900px (menu
  splits into links + preview), 1024px (desktop header).
- **Gutter** `--gutter`: 16 / 24 / 32px at those breakpoints, never inside the safe area.
- **Containers:** `.container` (1280px content), `[data-width="wide"]` (1600px), `[data-width="text"]` (65ch).
- **Primitives:** `.flow` (vertical rhythm between children; `data-space="xs|m|l|xl"`), `.section`,
  `.cluster` (wrapping inline group), `.grid` (auto-fill columns of at least `--grid-min`), `.measure`.
  Spacing between siblings belongs to the parent primitive, never to the children.
- **Full-bleed imagery** sits outside `.container`. Never use `100vw`, which overflows wherever a classic
  scrollbar takes up width.
- **Header and logo sizes are owner-approved** (brief §4): 88/72px mobile, 104/88px tablet, 120/104px desktop.
  The header is not yet aligned to `--gutter`: that is part of the Step 2 shared structure.

## Shape, focus and touch

- Radii: `--radius-s` 8px (fields, small controls), `--radius-m` 12px (panels, images), `--radius-pill` for
  buttons and icon controls. Hairlines: `--line-width` 1px.
- Focus: 3px solid white ring, offset 3px, on `:focus-visible`. It is never hidden by the fixed header
  (tested).
- Targets: `--target-min` 44px for buttons, summaries and icon controls; text links follow WCAG 2.5.8.
- Hover styles only inside `@media (hover: hover) and (pointer: fine)`.

## Motion

| Token | Value | Use |
|---|---|---|
| `--ease-spring` / `--dur-spring` | critically damped spring (damping 1.0, response 0.4s) sampled into `linear()` / 590ms | things that move: panels, image transitions |
| `--ease-out` | `cubic-bezier(.22, 1, .36, 1)` | entering and fading in |
| `--ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | moving between two resting places |
| `--dur-instant` | 100ms | press feedback |
| `--dur-short` | 250ms | menus, small state changes |
| `--dur-medium` | 450ms | overlay fades |
| `--dur-long` | 600ms | media cross-fades |
| `--dur-logo` | 900ms | loader → header logo travel (mirrored in `loader.ts`) |

- CSS transitions and WAAPI first; Motion (JS) only with a demonstrated need (owner decision).
- No overshoot by default. Bounce only after a momentum gesture (lightbox swipe), never on a menu.
- Animate `transform` and `opacity` only.
- `prefers-reduced-motion: reduce`: slides, scales and parallax become opacity fades or static states. Video
  does not autoplay.
- Browsers without `linear()` (before Safari 17.2) fall back to `ease` because the token is invalid at computed
  time. Nothing breaks.

## Component conventions

- One `.astro` file per component in `src/components/`, styles in `components.css` (or a scoped `<style>`
  that uses tokens only). Class names are plain kebab-case, scoped by a component prefix (`.nav-*`, `.hero-*`).
- Native HTML first: `<dialog>`, `<details name>`, popover, `<button command>`, each with the fallbacks
  documented in brief §17.
- Hotel facts are rendered with `<Fact id="…" />`, never typed into markup (`docs/content-architecture.md`).
- Photographs come from `getPhoto(id, section)`, never direct imports (`src/assets/photos/README.md`).
- Interactive states to design for every control: default, hover (fine pointer), focus-visible, active/pressed,
  disabled, and reduced motion.

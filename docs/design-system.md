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
| `--ri-black` | `#000000` | **Approved** (owner, Step 2) | Full-screen menu overlay **only** (brief §4), via `--color-overlay` |
| `--provisional-*` | the POC greys and alpha values | **Not approved** | Page background, body and secondary text, lines, scrims (see below) |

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
| statement | 36 → 76px | 1.06 | −0.03em | homepage introduction statement | `.home-statement` |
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
- Running text stays within `--measure` (65ch). Since 2026-12-09 this includes menu dish descriptions, menu notes and
  disclaimers, and `.notice` boxes, which ran to 120–140 characters on wide screens.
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
  The header, footer and containers all align to `--gutter`.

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
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | entering, exiting, press feedback (`animate` skill curve) |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | moving or revealing on screen (`animate` skill curve) |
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

## Shared structure (Step 2)

All pages share one header, menu and footer, driven by `src/site/navigation.ts` (the seven pages and the
three legal pages, with their permanent URLs).

**Header** (`SiteHeader.astro`, `src/scripts/header.ts`)

- *Overlay* state, only on pages that open with full-bleed imagery (`overlayHeader`; currently the homepage,
  and Aqua Lounge once its opening photograph exists). At the top of the page the header is transparent,
  with a legibility scrim (provisional colour). Once the page scrolls it becomes charcoal `#2B2A28`, which
  joins the logo's own background seamlessly.
- *Solid* state everywhere else: charcoal from the start.
- The charcoal surface is a `::before` layer that fades by opacity over `--dur-short`, with no fade under
  reduced motion. The fade is enabled only after the first state is known, so a page never animates its
  header on load.
- **Fallbacks:** the overlay state is decided before first paint, and only where `IntersectionObserver`
  exists. Without JavaScript, without that API, or with `prefers-reduced-transparency` or
  `prefers-contrast: more`, the header stays charcoal.
- `scroll-padding-top` keeps anchors and focused elements clear of the fixed header.
- Controls, right to left: menu · Book a Stay · ENG.

**Book a Stay** (`BookingMenu.astro`)

- A native popover with the MakeMyTrip and Booking.com links, rendered from the fact registry. They open
  in the same tab.
- Below 400px the button reads "Book"; its accessible name stays "Book a Stay" (WCAG 2.5.3: the visible
  label is part of the name). The target is 44px.
- Keyboard: Enter/Space opens it, Tab enters it, Escape closes it and returns focus. `aria-expanded` is
  mirrored on the button. Opening the menu closes it.
- Browsers without the Popover API get a plain link to the footer's booking links (`#booking`).

**Menu** (`NavDialog.astro`)

- Full-screen black overlay with the seven page links in brief order. The current page is underlined in
  gold. Site search stays inside the menu.
- Contextual preview: one frame per page, stacked, cross-fading on keyboard focus and on mouse/trackpad
  hover only. It swaps instantly under reduced motion.
- Frames show **owner-approved RI photographs only** (`preview` in `navigation.ts`, through `getPhoto`),
  loaded lazily when the menu opens. Until a page has one, its frame is a neutral placeholder showing the
  page name: never stock or AI imagery.
- Desktop: links left, preview right. Mobile: preview above the links.

**Footer** (`SiteFooter.astro`)

- Normal and understated, holding:
  - the logo (a faithful copy, hidden only while the loader runs, so two logos are never on screen during
    the transition);
  - the address, with the street address and Google Maps directions shown as visible TBC;
  - contacts: main mobile, WhatsApp, both landlines and both emails, all from the registry. Manager
    Operations is reserved for Location & Contact;
  - Explore (the seven pages), Book a Stay (`#booking`) and the legal links.
- No copyright line until the legal entity is verified, and no booking banner.

## Component conventions

- One `.astro` file per component in `src/components/`, styles in `components.css` (or a scoped `<style>`
  that uses tokens only). Class names are plain kebab-case, scoped by a component prefix (`.nav-*`, `.hero-*`).
- Native HTML first: `<dialog>`, `<details name>`, popover, `<button command>`, each with the fallbacks
  documented in brief §17.
- Hotel facts are rendered with `<Fact id="…" />`, never typed into markup (`docs/content-architecture.md`).
- Photographs come from `getPhoto(id, section)`, never direct imports (`src/assets/photos/README.md`).
- Interactive states to design for every control: default, hover (fine pointer), focus-visible, active/pressed,
  disabled, and reduced motion.

## Pages (Step 3)

**Building blocks** (`src/components`, `src/styles/pages.css`):

- `PageIntro`: eyebrow + the page's single `h1` (display size) + lead.
- `MediaFrame`: an approved photo via `getPhoto`, or a neutral frame that names the photograph still needed, as a
  visible TBC (faint dashed outline).
- `Draft`: Claude-written copy awaiting owner approval. Labelled "Draft copy" on staging; a production build fails.
- `Fact` (`linkClass` styles a registry link as a `.button`), `Tbc`, `GoogleTrust`.
- Layout patterns: `.section` (with `.is-band`, a charcoal chapter), `.section-head` (`.is-centred`), `.split`
  (`.is-media-wide`, `.is-reversed`), `.stack`, `.details` (label/value), `.notice` (approved restrictions),
  `.plain-list`, `.onward` (a gold-underlined link that leads on), `.button` / `.button.is-quiet`.

**Motion inventory.** Every item passed the `animate` gate: frequency, then purpose, then cheapest tool.

| Motion | Where | Purpose | Tool and values | Reduced motion / fallback |
|---|---|---|---|---|
| Button press | `.button` | Feedback | CSS `scale(0.97)`, `--dur-instant`, `--ease-out` | No scale |
| Accordion | Rooms & Suites | State indication | `::details-content` block-size, `--dur-short`, `--ease-out` | Instant |
| Menu link entrance | Menu | Spatial cue | `@starting-style`, 8px lift and opacity, 30ms stagger | None |
| Preview cross-fade | Menu | Preventing a jarring change | Opacity, `--dur-short` | Instant |
| Header surface | Overlay header | State indication | Opacity layer, `--dur-short`; off until the first state is known | Instant |
| Hero opening | Homepage, first visit and logo replay | Spatial continuity (Casa Momo-informed) | WAAPI clip-path, same 900ms curve as the logo | None |
| Logo replay hand-off | Any page → homepage via the logo | Spatial continuity | Cross-document view transition of the one logo (header → loader centre), then the loader | Plain page load |
| "Explore the rooms" | Homepage introduction | Feedback, direction | Underline `scaleX` + arrow `translateY(3px)`, `--dur-short`; press `scale(0.97)`; smooth scroll | No movement; instant jump |
| Scroll reveal | Homepage media | Preventing a jarring change (marketing surface) | clip-path, `--dur-long`, `--ease-in-out`, once | Visible |
| Parallax | Explore Varanasi | Depth (brief §6) | Scroll-driven `translate` ±5%, 12% vertical overscan | Static |

Not animated, deliberately: search results, facts, contact details, and anything opened by a keyboard shortcut.

**Reference adaptations** (inspiration only; nothing copied):

| Reference | Adapted idea | Where |
|---|---|---|
| Casa Momo | One continuous opening: the single logo travels to the header while the hero imagery opens out | `loader.ts`, `pages.css` |
| Red Dot Tours | Editorial pacing: full-bleed moments, quiet centred text, large type over imagery | Homepage |
| Hotel 6000 | Close control in the trigger's place; brief link entrance; contextual previews | Menu |
| Story Hero | One restrained trust line inside the hero copy, never a badge | `GoogleTrust.astro` |

## Step 4 components

| Component | Behaviour | Motion | Reduced motion / no JavaScript |
|---|---|---|---|
| `ClickToLoadMap.astro` | Nothing loads from Google until "Show the map" is pressed; a notice names Google Maps first. The iframe is titled and receives focus. Only `https://www.google.com/maps/embed?…` values are accepted. TBC frame until `location.map` is Confirmed. | None | Without JavaScript the button is hidden; the directions link (once Confirmed) still works |
| `MenuBook.astro` + `menu-nav.ts` | Sticky category bar (`aria-current` on the section in view; a clicked category stays current until the visitor scrolls). Prices only in `.menu-price`, only from approved menus (`src/menus/`). | Smooth scroll to a category | Instant jump; plain anchor links |
| `Lightbox.astro` + `lightbox.ts` | Modal `<dialog>`, counter "n of N" (live region), 44px close/previous/next, arrows/Home/End, wrap-around, focus returned on close. Swipe tracks 1:1 with rubber-band at the ends; commits at 25% width or 0.5 px/ms. Comparison with PhotoSwipe: `docs/lightbox-evaluation.md` (removed 2026-12-04; in git history at 63253d5). | Settle with `--ease-out` | Instant change (tracking stays); without JavaScript thumbnails link to the full image |
| Footer "More booking options" | Footer only (`SiteFooter.astro`, `src/site/booking.ts`). Heading in the footer label style, then two compact wrapped rows (muted group label + text links). Links open in a new tab and say so to screen readers; ≥24px targets; no badges or prices. | None | Plain links |

## Redesign (2026-12-03): luxury editorial × contemporary interaction × Indian hospitality

Implemented in `src/styles/editorial.css`, which loads last in the components layer and refines the earlier rules
without `!important`. Before/after screenshots (`docs/redesign/`, (removed 2026-12-04; in git history at 63253d5)) (desktop 1440, phone
390).

**Colour.** Every provisional token is now one of the three brand colours (charcoal `#2B2A28`, champagne `#D7B56D`,
white), solid or at a fixed opacity (approval pack §4, Proposal 1). The tokens stay *provisional*, and the production
gate keeps refusing them until the owner approves the palette.
- Page: charcoal.
- Bands: white 3.5%.
- Secondary text: white 72%.
- Control borders: white 48%.
- Hairlines: white 16%.
- Champagne hairline marks: gold 55%.
- Satvik Bhoj surface: white paper with charcoal text.

The token unit test composites translucent colours before checking contrast (every pairing ≥ AA).

**Type.** The hero name (`--text-hero-*`) runs from about 48px to 136px, with 0.92 leading and −0.045em tracking.
Section titles use the display step. Kickers combine a champagne index number, a hairline and uppercase tracked at
0.18em. Montserrat throughout.

**Shape.** Imagery and frames are square-edged (2px). Pills are kept only for the actions in the header and the
hero's booking links.

**Compositions (one per section, never repeated):**
- Hero: bottom-anchored name, with the booking choice beside it.
- Introduction: an asymmetric statement with an architectural portrait.
- Rooms: a large photograph, a staggered detail, and a numbered typographic index of the other categories.
- Aqua Lounge: a full-bleed stage, then a staggered strip of four spaces.
- Dining: an overlapping image pair for Simply Benares; a white surface for Satvik Bhoj.
- Explore Varanasi: type only, with no licensed photograph and no empty frame.
- Page openings: a large title with the lead set beside it.
- About: a night-time full-bleed opening.

**Motion (`apple-design`: response, interruptibility, critically damped springs):**
- Loader: real readiness. The ring dissolves, then the same logo travels to the header on the `--ease-spring` curve
  while the hero opens from its inset, its photograph settles from a 1.12 scale, and the hero lines rise in a 60ms
  cascade. Any input finishes every animation at once.
- Scroll-linked (compositor-only, never forced): the hero settles and recedes, and the Aqua Lounge stage gains depth.
- Press feedback: scale .97 on pointer-down.
- Hover: on fine pointers only.
- Reduced motion: opacity only, and no scroll-linked motion.
- Cross-page view transitions: a 250ms cross-fade.

**Photographs.** A house grade (`scripts/grade-photos.mjs`) applies a uniform global white balance, exposure, contrast,
colour and sharpening as derivatives, and crops away the corner watermark on 13 room photographs. Originals are
unchanged. The brand artwork is never graded.

## Final pass (2026-12-04): components and rules added on the owner's instructions

| Component | Where | Rules |
|---|---|---|
| `PhoneActionBar.astro` | every page, below 640px | Call · WhatsApp · Book, sharp liquid glass, fixed bottom; `--action-bar-h` (tokens.css, 0 above 640px) reserves room at the page foot; Book opens `#action-book-menu` (MakeMyTrip, Booking.com, new tab), or links to `#booking` without the Popover API. The header's Book is hidden below 640px. |
| `DietMark.astro` | Dine menu | Printed Indian veg/non-veg mark (square on white; green dot / red triangle). `--color-veg` #008000 and `--color-nonveg` #E31E25 (logo red) are used by `.diet-mark` only (tokens test). Word kept for screen readers. |
| `MenuIcon.astro` | Dine menu headings and category bar | One gold line icon per category; Tabler Icons v3.55.0 paths (MIT, `docs/licences/`). Decorative. |
| `src/scripts/menu-filter.ts` | Dine menu | "Veg only" toggle (`aria-pressed`): hides `[data-diet="non-veg"]` dishes and groups; polite count; hidden without JavaScript. |
| `.home-plan` | homepage end | "Plan your stay": the two booking channels and Call / WhatsApp, from the registry. |
| `.hero-scroll` | homepage hero | Static sharp glass square with a gold arrow (no animation) to `#welcome`; bottom-right on phones, clear of the rating and the bar. |

- Inner-page covers: 75svh (min 440px); the homepage hero stays 100svh.
- Page curtain: 550ms down, 800ms up (`src/scripts/page-curtain.ts`); first-visit hold 1.1s (`loader.ts`).
- Link hover: never an underline; text links turn champagne gold and grow to 1.05 (springing back), solid buttons grow
  to 1.04; colour only under reduced motion. Resting underlines on inline links in sentences stay (WCAG 1.4.1).
- Menu hierarchy: category = light gold display title over a gold rule; Veg/Non-veg group = a quiet gap; dish =
  footnote-size medium white with a gold price.

## 3D and animation (2026-12-04)

| Piece | Where | Rules |
|---|---|---|
| `specials-3d.ts` (GSAP) | Dine, chef's specials, at 1024px and wider | The section pins and centres; cards turn from −28° to 0° to 28° in a 1400px perspective as they cross; scroll-linked (scrub). No opacity change. |

## Design and copy audit (2026-12-09)

- **One icon line weight:** every line icon uses `stroke-width: var(--icon-stroke)` (1.5). Before, five weights were in use
  (1.2, 1.5, 1.6, 1.75, 2).
- **Insets follow the scale:** the Book menu and hero copy sit on the page margin (`--gutter`, with the safe area); the
  hero video control keeps its owner-set 16px inset (`--space-s`). Fixed spacing values equal to a scale step use the
  token; values between steps (.55rem, .6rem, 1.2rem, .7rem) are deliberate optical adjustments and stay.
- **Stylesheets consolidated:** 416 declarations that never changed a computed value (always overridden by a later
  rule, or matching no element anywhere) were removed from base, layout, components, pages, editorial and utilities
  CSS. Method: every rule was tagged, each declaration removed in the browser and the computed values compared on every
  page at 13 widths in desktop, touch, reduced-motion, high-contrast and print configurations; removals were then
  re-verified together (duplicates), and the result checked pixel-for-pixel (24 full-page screenshots and 12 states:
  menu, booking popovers, lightbox, scrolled header, accordion, FAQ, veg filter, hover, focus) and with all test suites.
  Kept on purpose: rules inside `@supports` (other browsers' fallbacks), declarations on dialogs and popovers themselves
  (the browser adds styles when they open), and rules for classes still used in markup or scripts.
- **Homepage section labels removed** (owner: "01 Welcome, 02 Stay … as I have seen this on many generic AI
  websites"). Each section keeps its own heading. Inner-page eyebrows are unchanged.


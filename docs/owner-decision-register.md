# Owner decision register

Working register for implementation. The authoritative record is `PROJECT_BRIEF.md` §15 (decision log) and
§16 (unresolved items). This file adds three things:

1. **Owner rules learned from corrections:** each with where it is enforced.
2. **Reversible defaults Claude chose:** routine choices made under the Step 3 autonomy instruction.
3. **Pending owner inputs:** what blocks a production launch.

Rules here come only from the owner's own instructions or explicit approvals. A reason is recorded only when the
owner gave one. Claude's own design opinions are never attributed to the owner.

## 1. Owner rules (from explicit corrections and approvals)

| Rule | Owner source | Enforced by |
|---|---|---|
| Staging stays indexable, shells and pages with visible Verify/TBC markers included. Content status never adds `noindex` by itself; only `/sample/` and the 404 are `noindex`. | Step 2 decision B, correction | `tests/site.cjs` (2 Indexing), `BaseLayout` `kind` |
| Visible Verify/TBC indicators are fine on staging; never presented as verified; blocked in production. | Step 1 review | `<Fact>`, `<Tbc>`, `scripts/check-release.mjs`, `tests/site.cjs` (6 Facts) |
| Black `#000000` is approved for the full-screen menu overlay only. | Step 2 correction | `tests/unit/tokens.test.mjs` ("approved black is used for the menu overlay only") |
| No red interface token; no invented colours; unresolved treatments stay provisional behind the production gate. | Step 1 review, Step 2 decision F | Token tests, release gate (colour) |
| Navigation label "Home" is kept. | Step 2 correction | `tests/fixtures.cjs` `mainLabels`, `tests/site.cjs` (8) |
| Booking links open in the same tab; "Book" on narrow screens with the accessible name "Book a Stay" and a 44px target. | Step 2 decision C | `tests/qa.cjs` (7), `tests/site.cjs` (8) |
| Footer contacts: main mobile, WhatsApp, both landlines, both emails; Manager Operations only on Location & Contact. Copyright line "© <year> Hotel Runway Inn" from the owner-confirmed legal name (2026-12-03). | Step 2 decisions D, E | `tests/site.cjs` (8), `tests/qa.cjs` (7) |
| Transparent header only where full-bleed opening imagery is used (homepage and Aqua Lounge, which has its opening photograph since 2026-12-03). | Step 2 additional decision 1 | `tests/fixtures.cjs` `overlayHeaderPages`, `tests/qa.cjs` (7) |
| Menu previews: approved RI photographs only; neutral placeholders until then; never stock or AI imagery. | Step 2 additional decision 2 | `getPhoto()` (approval required in every stage), `tests/qa.cjs` (7) |
| Permanent URLs as approved; not renamed casually. | Step 2 decision A | `src/site/navigation.ts`, `tests/fixtures.cjs` |
| Keep "Babatpur, Varanasi, India" and "the airport is within walking distance"; airport walking distance and time are never published (owner, 2026-12-03). | Step 1 review | Registry (`hotel.locality`, `location.airportWalkable`, `location.airportWalkDistance` TBC), verbatim test |
| Zomato/Swiggy links labelled "Hotel Runway Inn"; no delivery disclaimer or promise; no ordering system. | Brief §15 Dine decision | `tests/site.cjs` (9 Content rules: no delivery/guarantee wording), `tests/qa.cjs` (8) |
| Story Hero: borrow only the restrained placement of one trust line inside the hero; no Trustpilot branding, rating, count or wording. Superseded in substance by the 2026-12-03 Google trust element rule below. | Step 3 instruction | `GoogleTrust.astro`, `tests/qa.cjs` (8b) |
| Clicking the RI logo replays the complete homepage opening (from any page and on the homepage); ordinary navigation and the menu's Home link never do; reduced motion gets the simplified version; no JavaScript = an ordinary link. | Homepage refinement | `tests/qa.cjs` (8c: replay paths, one logo, modified clicks, reduced motion, no JS) |
| The homepage introduction is a prominent statement (about 56–76px desktop, 36–46px phones) with readable supporting copy (≥18px) and one "Explore the rooms" link; content and draft labels unchanged. | Homepage refinement | `--text-statement-*` token, `tests/qa.cjs` (8c: sizes, CTA by mouse, keyboard, touch, reduced motion) |
| Hero video control sits bottom-right (the bottom-left is kept for the hotel name and its content). | Homepage refinement (supersedes brief §5 "bottom-left") | `tests/poc.cjs` (4), `tests/qa.cjs` (8d) |
| Additional booking platforms ("Booking platforms": Agoda, Goibibo, Trip.com, Hotels.com, ixigo, Bag2Bag; "Price comparison": Trivago, Skyscanner, Google Hotels) appear **only** in the footer's "More booking options": never in the hero, room cards or pages, Book a Stay, any button, call to action, menu or page content; no badges or prices. They open in a new tab; MakeMyTrip and Booking.com stay the only primary options, in the same tab. No Expedia link without a verified listing. | Footer booking links instruction (2026-12-02) | `src/site/booking.ts`, `tests/site.cjs` (8: More booking options, every page), `tests/qa.cjs` (7e) |
| Three room categories only: Premium Economy, Business Class, Junior Family Suite. The Maharaja Luxury Family Suite does not exist and never appears (no "sold out", "unavailable" or "coming soon"); its facts are `withdrawn` (audit record only); no photograph is associated with it; no replacement or rename. | Owner correction (2026-12-02) | `withdrawn` status in `src/facts/types.ts` (throws in every stage), `tests/unit/facts.test.mjs`, `tests/site.cjs` (10: withdrawn facts in no built file; exactly three rooms), `tests/qa.cjs` (8: rooms, featured rooms), search case "Maharaja" → no results |
| Owner content package 2026-12-03 is the source of truth: facts recorded in brief §15; every package photograph approved; no video (the low-resolution footage is never used, the homepage hero is a photograph). | Owner, 2026-12-03 | Registry, `manifest.json` approvals, `tests/poc.cjs` (4: no video on the homepage) |
| The two Satvik Bhoj images are the complete, final Satvik Bhoj set. | Owner, 2026-12-03 | `src/site/gallery.ts` |
| The official restaurant name is **Satvik Bhoj** (not "Satvik Bhojan"), used everywhere public-facing: headings, navigation, copy, SEO metadata, structured data and alt text. The banner and poster stay unchanged as approved final artwork although they read "Satvik Bhojan". | Owner, 2026-12-03 | Fact `dine.satvikBhoj.name`, `tests/site.cjs` (9 Content rules: no "Bhojan" in any built page) |
| The Satvik Bhoj poster is displayed exactly as supplied (all text, artwork and printed phone numbers): not cropped, edited or redesigned. Its printed numbers are never links and never presented as verified hotel contacts. | Owner, 2026-12-03 | `src/pages/dine.astro` (1:1 contained frame, square corners), `tests/site.cjs` (9 menus/poster check), registry holds no poster numbers |
| Google trust element (Decision 8 revision): a static "View us on Google" link (Google-style symbol, external-link arrow, new tab) to the verified Business Profile. No rating, review count, live data, API, widget, scraping or paid service. Placeholder until the URL is verified. | Owner, 2026-12-03 | `GoogleTrust.astro`, fact `google.profile`, `tests/qa.cjs` (8b), `tests/fixtures.cjs` `removedFactIds` |
| Homepage featured room: **Business Class** only (the other two categories as links). | Owner, 2026-12-03 (package handoff) | `tests/fixtures.cjs` `featuredRooms`, `tests/qa.cjs` |
| Room areas and rates are not published; maximum occupancy 2–3 guests, bed statement and shared amenities only. | Owner, 2026-12-03 | Registry (`withdrawn` areas), `tests/fixtures.cjs` `withdrawnText` |
| Each menu is published exactly as printed from its own PDF (items, prices, descriptions, symbols, notes); prices never transferred; source spelling never corrected; the approved disclaimer with both; Satvik Bhoj ratings only with "Ratings are subject to change." | Owner, 2026-12-03 | `src/menus/index.ts`, `tests/unit/menus.test.mjs`, `tests/site.cjs` (9 menus) |
| Drafted copy must be clearly distinguished from verified facts. | Step 3 instruction | `<Draft>` (visible "Draft copy"), release gate, `tests/site.cjs` (9), `tests/qa.cjs` (8) |

## 2. Reversible defaults chosen by Claude (Step 3)

Each is a single, easily changed choice. None changes a fact, the brand or a business commitment.

| Choice | Where | Why (Claude's reasoning, not an owner preference) |
|---|---|---|
| ~~Homepage features Business Class and Premium Economy~~ Superseded by the owner (2026-12-03): Business Class only. | `src/pages/index.astro` | Now an owner rule (§1). |
| Rooms accordion opens with the first room expanded. | `src/pages/rooms.astro` | Shows the common path first (apple-design §16). |
| Aqua Lounge party enquiry shows direct contacts (mobile, WhatsApp, general email) until the form exists. | `src/pages/aqua-lounge.astro` | Avoids a form that cannot be sent. The form's fields and Basin endpoint are TBC. |
| Gallery lightbox: native `<dialog>` adopted over PhotoSwipe after the required comparison (Step 4). | `Lightbox.astro`, `docs/lightbox-evaluation.md` (removed 2026-12-04; in git history at 63253d5) | Both meet brief §6. Native has true modal semantics, honours reduced motion, is ~1/20 of the size and adds no dependency. PhotoSwipe's zoom is not required; it remains the fallback if zoom is wanted. |
| Menu close control is icon-only, in the menu button's position. Menu links get a 30ms staggered entrance. | `NavDialog.astro`, `pages.css` | Spatial consistency (Hotel 6000-informed); no motion under reduced motion. |
| Easing tokens changed to the `animate` skill's sanctioned curves. | `tokens.css` | The skill's rule: no hand-rolled curves. The Step 1 values were hand-picked. |
| Loader logo travel keeps its approved timing (900ms `ease-in-out`); the hero reveal matches it. | `loader.ts` | The loader is owner-approved and tested; the reveal joins it rather than changing it. |
| Logo replay runs through a fresh page load (a one-time flag consumed before first paint), not by re-animating a rendered page. | `SiteHeader.astro`, `BaseLayout.astro` | Reuses the tested first-visit path exactly; no flash of an unanimated homepage, no duplicate loaders, top of page. The browser's cross-document view transition carries the same logo from the header to the loader centre. |
| "Explore the rooms" leads to the featured rooms on the homepage (smooth scroll, focus moved to the section heading), not to the Rooms page. | `index.astro`, `smooth-anchor.ts` | Keeps the visitor in the homepage story; the featured rooms then lead to the full page. |
| Statement line breaks: "A calm stay / at the edge / of Varanasi" from 640px; natural balanced wrapping on phones. | `pages.css` | Deliberate editorial breaks where the measure allows; no forced breaks on narrow screens. |

### Added in the pre-production review (2026-12-03)

| Choice | Where | Why (Claude's reasoning, not an owner preference) |
|---|---|---|
| Menu previews show each page's own lead photograph. Location uses the dusk façade, not the wayfinding sign, because that sign advertises "BANQUET", an unconfirmed facility. | `src/site/navigation.ts` | The Step 2 rule allowed only placeholders until approved photographs existed; they now do. |
| Share image (Open Graph) per page = that page's preview photograph, 1200 px. | `BaseLayout.astro` | Shared links previously showed no image. |
| Each room shows four more photographs from its own approved set, opening in a lightbox. The business-class-20 photo (safe and iron, unconfirmed) is excluded. | `src/pages/rooms.astro` | One photograph per category undersold the 10–20 the owner supplied. |
| Aqua Lounge: the airport-transfer notice is removed (it is on Location & Contact). "Submitting it is an enquiry…" is replaced with a draft line until the form exists. | `aqua-lounge.astro` | Brief §6 keeps transfer enquiries separate from party enquiries; the form-only wording described a form that does not exist. |
| Eyebrows that only repeat their heading are omitted (Dine, Gallery, About RI, Location & Contact, Explore Varanasi, Travel Zone). | `PageIntro.astro`, pages | Redundant labels. |
| Headings beside a column of details are top-aligned. Each restaurant on Dine links straight to its own menu. | `pages.css`, `dine.astro` | Alignment, and a 27,000 px page on phones. |

## 3. Pending owner inputs (block a production launch)

Updated after the owner content package (2026-12-03; full reconciliation in `docs/owner-package-audit.md`). Resolved
by the package: media set, address and links, menus, both restaurants' hours, room details, check-in/out, legal name,
airport transfer contact, Aqua Lounge fields and response time.

| Needed | Unblocks | Source |
|---|---|---|
| Meanings of the menu symbols (☆, chef's hat, "BEST SELLER"), only if they should be explained | Replaces the draft "not explained" note | Audit §4 #4 |
| Owner approval of every `<Draft>` passage (listed by `grep -rn "<Draft" src/pages`) | Production copy gate | Step 3 |
| Google Business Profile URL, verified on a phone (opens the hotel's own profile) | The hero's "View us on Google" link | §16.9 |
| Both Maps short links checked on a device; the map embed URL | Directions (Verify), the map | §16.13 |
| Licensed Explore Varanasi photographs with licence records (optional) | Explore Varanasi imagery | §6 |
| Launch stage: legal pages and the lawyer's review; tracking inventory and consent; the Basin form (**on hold**); 17 provisional colour tokens; production domain; robots.txt review; real-browser and screen-reader testing | Production | §16 |

The complete launch register (status, evidence, owner, whether it blocks launch) is `docs/production-readiness.md`. The Step 4 input formats are in `docs/step4-owner-inputs.md` (removed 2026-12-04; in git history at 63253d5).

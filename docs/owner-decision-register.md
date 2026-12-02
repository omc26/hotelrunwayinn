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
| Footer contacts: main mobile, WhatsApp, both landlines, both emails; Manager Operations only on Location & Contact. No copyright line until the legal entity is verified. | Step 2 decisions D, E | `tests/site.cjs` (8), `tests/qa.cjs` (7) |
| Transparent header only where full-bleed opening imagery is used (homepage; Aqua Lounge once its photograph exists). | Step 2 additional decision 1 | `tests/fixtures.cjs` `overlayHeaderPages`, `tests/qa.cjs` (7) |
| Menu previews: approved RI photographs only; neutral placeholders until then; never stock or AI imagery. | Step 2 additional decision 2 | `getPhoto()` (approval required in every stage), `tests/qa.cjs` (7) |
| Permanent URLs as approved; not renamed casually. | Step 2 decision A | `src/site/navigation.ts`, `tests/fixtures.cjs` |
| Keep "Babatpur, Varanasi, India" and "the airport is within walking distance"; exact distance, time and route TBC. | Step 1 review | Registry (`hotel.locality`, `location.airportWalkable`, `location.airportWalkDistance` TBC), verbatim test |
| Zomato/Swiggy links labelled "Hotel Runway Inn"; no delivery disclaimer or promise; no ordering system. | Brief §15 Dine decision | `tests/site.cjs` (9 Content rules: no delivery/guarantee wording), `tests/qa.cjs` (8) |
| Story Hero: borrow only the restrained placement of one trust line inside the hero; no Trustpilot branding, rating, count or wording; Google figures pending verification, never invented. | Step 3 instruction | `GoogleTrust.astro`, `tests/qa.cjs` (8b) |
| Clicking the RI logo replays the complete homepage opening (from any page and on the homepage); ordinary navigation and the menu's Home link never do; reduced motion gets the simplified version; no JavaScript = an ordinary link. | Homepage refinement | `tests/qa.cjs` (8c: replay paths, one logo, modified clicks, reduced motion, no JS) |
| The homepage introduction is a prominent statement (about 56–76px desktop, 36–46px phones) with readable supporting copy (≥18px) and one "Explore the rooms" link; content and draft labels unchanged. | Homepage refinement | `--text-statement-*` token, `tests/qa.cjs` (8c: sizes, CTA by mouse, keyboard, touch, reduced motion) |
| Hero video control sits bottom-right (the bottom-left is kept for the hotel name and its content). | Homepage refinement (supersedes brief §5 "bottom-left") | `tests/poc.cjs` (4), `tests/qa.cjs` (8d) |
| Additional booking platforms ("Booking platforms": Agoda, Goibibo, Trip.com, Hotels.com, ixigo, Bag2Bag; "Price comparison": Trivago, Skyscanner, Google Hotels) appear **only** in the footer's "More booking options": never in the hero, room cards or pages, Book a Stay, any button, call to action, menu or page content; no badges or prices. They open in a new tab; MakeMyTrip and Booking.com stay the only primary options, in the same tab. No Expedia link without a verified listing. | Footer booking links instruction (2026-12-02) | `src/site/booking.ts`, `tests/site.cjs` (8: More booking options, every page), `tests/qa.cjs` (7e) |
| Three room categories only: Premium Economy, Business Class, Junior Family Suite. The Maharaja Luxury Family Suite does not exist and never appears (no "sold out", "unavailable" or "coming soon"); its facts are `withdrawn` (audit record only); no photograph is associated with it; no replacement or rename. | Owner correction (2026-12-02) | `withdrawn` status in `src/facts/types.ts` (throws in every stage), `tests/unit/facts.test.mjs`, `tests/site.cjs` (10: withdrawn facts in no built file; exactly three rooms), `tests/qa.cjs` (8: rooms, featured rooms), search case "Maharaja" → no results |
| Drafted copy must be clearly distinguished from verified facts. | Step 3 instruction | `<Draft>` (visible "Draft copy"), release gate, `tests/site.cjs` (9), `tests/qa.cjs` (8) |

## 2. Reversible defaults chosen by Claude (Step 3)

Each is a single, easily changed choice. None changes a fact, the brand or a business commitment.

| Choice | Where | Why (Claude's reasoning, not an owner preference) |
|---|---|---|
| Homepage features **Business Class** and **Premium Economy** (from 2026-12-02; previously Maharaja Luxury Family Suite and Business Class, until the owner removed that suite). | `src/pages/index.astro` `featured` | The brief says "two featured rooms" without naming them. Of the three remaining categories, these two have Confirmed names; Junior Family Suite's name is still Verify. Business Class stays the lead card, as before. |
| Rooms accordion opens with the first room expanded. | `src/pages/rooms.astro` | Shows the common path first (apple-design §16). |
| Aqua Lounge party enquiry shows direct contacts (mobile, WhatsApp, general email) until the form exists. | `src/pages/aqua-lounge.astro` | Avoids a form that cannot be sent. The form's fields and Basin endpoint are TBC. |
| Gallery lightbox: native `<dialog>` adopted over PhotoSwipe after the required comparison (Step 4). | `Lightbox.astro`, `docs/lightbox-evaluation.md` | Both meet brief §6. Native has true modal semantics, honours reduced motion, is ~1/20 of the size and adds no dependency. PhotoSwipe's zoom is not required; it remains the fallback if zoom is wanted. |
| Menu close control is icon-only, in the menu button's position. Menu links get a 30ms staggered entrance. | `NavDialog.astro`, `pages.css` | Spatial consistency (Hotel 6000-informed); no motion under reduced motion. |
| Easing tokens changed to the `animate` skill's sanctioned curves. | `tokens.css` | The skill's rule: no hand-rolled curves. The Step 1 values were hand-picked. |
| Loader logo travel keeps its approved timing (900ms `ease-in-out`); the hero reveal matches it. | `loader.ts` | The loader is owner-approved and tested; the reveal joins it rather than changing it. |
| Logo replay runs through a fresh page load (a one-time flag consumed before first paint), not by re-animating a rendered page. | `SiteHeader.astro`, `BaseLayout.astro` | Reuses the tested first-visit path exactly; no flash of an unanimated homepage, no duplicate loaders, top of page. The browser's cross-document view transition carries the same logo from the header to the loader centre. |
| "Explore the rooms" leads to the featured rooms on the homepage (smooth scroll, focus moved to the section heading), not to the Rooms page. | `index.astro`, `smooth-anchor.ts` | Keeps the visitor in the homepage story; the featured rooms then lead to the full page. |
| Statement line breaks: "A calm stay / at the edge / of Varanasi" from 640px; natural balanced wrapping on phones. | `pages.css` | Deliberate editorial breaks where the measure allows; no forced breaks on narrow screens. |

## 3. Pending owner inputs (block a production launch)

| Needed | Unblocks | Brief |
|---|---|---|
| Approved media set: hero footage or exterior photograph, rooms, restaurants, Aqua Lounge, gallery, menu previews | Every photograph slot, Aqua Lounge's transparent header, the gallery and its lightbox | §16.10 |
| Licensed Explore Varanasi photographs with licence records | Explore Varanasi imagery | §6 |
| Google rating and review count from the live Business Profile | Hero trust line | §16.9 |
| Verified street address, plus the Google Business Profile place or directions link | Footer, Location & Contact, map, structured data | §16.13 |
| Menus (Simply Benares, Satvik Bhoj) and optional PDF; Satvik Bhoj hours | Dine menus with category navigation | §16.12 |
| Simply Benares hours verified | Dine | §16.8 |
| Room details: occupancy, beds, amenities and inclusions; Junior Family Suite name; area verification | Rooms & Suites | §16.6, §16.15, §16.16 |
| Check-in and check-out times | Rooms & Suites | §16.17 |
| Aqua Lounge form (**on hold**, owner 2026-12-02; no plan purchase or live form without approval): Basin plan and form endpoint, fields, spam method, consent wording, response time (blockers B1–B5 in `docs/step4-owner-inputs.md`; Basin steps in `docs/basin-form-setup.md`) | Party enquiry form | §8, §16.18 |
| Airport transfer enquiry contact; airport walking distance and route | Location & Contact | §6, §16.7 |
| Legal entity; legal page content; the Indian lawyer's review | Privacy, Cookie and Terms pages; copyright line | §16.2, §16.14 |
| Remaining colour decisions (17 provisional tokens) | Production colour gate | §16.5 |
| Owner approval of every `<Draft>` passage (listed by `grep -rn "<Draft" src/pages`) | Production copy gate | Step 3 |
| Production domain and redirect method | Canonicals at migration | §16.3 |
| Review of the robots.txt training-crawler list | Production robots.txt | §9 |

The full Step 4 audit, with the exact format for each input and where it is entered, is in `docs/step4-owner-inputs.md`.

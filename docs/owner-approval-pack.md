# Owner approval pack

Prepared 2026-12-03 from the staging build at commit `265bebe` (branch `claude/ri-production-build`). Section 6
was revised the same day (Decision 8, commit `a71082a`), and the pack was reconciled with every decision
communicated so far. The implementation and deployment checklists are in `docs/launch-checklist.md`. Nothing here
changes the website. It gathers the decisions that are still yours, with the exact current content and screenshots
of the real site. The evidence is in `docs/owner-approval-pack/`.

- Screenshots are from the current build in Chromium.
- Images marked **simulated** were produced by changing styles or swapping an image in the browser only. They show
  what an option would look like. Nothing simulated has been committed to the site.
## Decision status (reconciled 2026-12-03)

**Already decided by you** (implemented; not to be revisited):

| Decision | Status |
|---|---|
| Hotel name Hotel Runway Inn; restaurants Simply Benares and **Satvik Bhoj** (never "Satvik Bhojan" in site text) | Implemented. Tests fail on "Bhojan" |
| Satvik Bhoj banner and poster: approved final artwork, unchanged; poster uncropped on Dine, not in the Gallery; printed numbers never links or contacts | Implemented and tested |
| No video (low-resolution footage withheld); hero is a photograph | Implemented |
| Maharaja Luxury Family Suite permanently withdrawn; three room categories only | Implemented and tested |
| Room areas, rates and airport walking distance/time not published | Implemented and tested |
| Business Class is the homepage featured room | Implemented |
| Booking: MakeMyTrip and Booking.com primary (same tab); nine other platforms footer only (new tab) | Implemented; re-audited 2026-12-03 |
| Both menus exactly as printed; ratings only with "Ratings are subject to change" | Implemented and tested |
| **Decision 8 (revised):** static "View us on Google" link; no rating, review count, API, paid service or live data | Implemented (`a71082a`); the destination URL awaits verification |
| Phase 1 English only; Hindi deferred | Gated |
| Basin form on hold; no analytics | Unchanged |

**Still yours to decide:** sections 1–5 and 7–10 below. The one-page list is §12 and `docs/launch-checklist.md`
(part C).

- Nothing in this pack approves or publishes anything. The production gate (`npm run build:production`) keeps
  refusing until each item is resolved.

**Contents:**
1. Website copy
2. Menu symbols
3. Explore Varanasi
4. Colour system
5. Homepage hero
6. Google trust element
7. Maps and directions
8. Legal, privacy and data
9. Booking links
10. Production domain
11. Launch blockers
12. Decision summary

---

## 1. Website copy (12 draft passages and 2 menu notes)

Machine-readable list of the passages, taken from the built pages: `copy/drafts.json`.

**Why each is marked Draft:** every passage below is editorial copy written by Claude, not text you supplied. Under
the Step 3 rule it carries a visible "Draft copy" label and blocks the production build until you approve it.

**What to do with each passage:**
- **Approve** (current or recommended wording), **edit**, or **delete**.
- Facts inside a passage (names, "three room categories", "the airport is within walking distance") are already
  Confirmed in the fact registry and are inserted automatically. Approving a passage approves only its wording.

### Home

| # | Exact current wording | Where | Supporting facts | Needs your confirmation | Recommendation |
|---|---|---|---|---|---|
| H1 | "A calm stay at the edge of Varanasi" | Introduction, the large statement under the hero (`copy/home-1.jpg`) | Locality "Babatpur, Varanasi, India" (Confirmed) | "Calm" is a characterisation. "At the edge of Varanasi" describes Babatpur's position relative to the city: confirm you are happy to say it | Keep if you agree with both. Factual alternative: "Your stay beside Varanasi's airport" (relies on the Confirmed "the airport is within walking distance") |
| H2 | "Three room categories, two restaurants and a rooftop Aqua Lounge, all under one roof." | Introduction, beside the statement (`copy/home-2.jpg`) | Three categories; Simply Benares and Satvik Bhoj; Aqua Lounge spaces include "Rooftop" (all Confirmed) | "All under one roof": confirm both restaurants and Aqua Lounge are in the hotel building | Keep, once confirmed |
| H3 | "From here, Varanasi opens up: the ghats along the Ganga, the temples and lanes of the old city, and the wider Purvanchal region beyond." | Explore Varanasi (`copy/home-3.jpg`) | Brief §6: Explore Varanasi, Purvanchal secondary | General description of Varanasi, no hotel claim. No distances or times, by design | Keep. Shorter alternative: "Beyond the hotel: the ghats along the Ganga, the old city's temples and lanes, and the wider Purvanchal region." |

### Rooms & Suites

| # | Exact current wording | Where | Supporting facts | Needs your confirmation | Recommendation |
|---|---|---|---|---|---|
| R1 | "Three room categories. Open one to see its occupancy, beds and amenities." | Page introduction (`copy/rooms-1.jpg`) | Three categories; occupancy, beds and amenities (Confirmed) | Nothing | Keep |

### Dine

| # | Exact current wording | Where | Supporting facts | Needs your confirmation | Recommendation |
|---|---|---|---|---|---|
| D1 | "Two restaurants under one roof: Simply Benares and Satvik Bhoj." | Page introduction (`copy/dine-1.jpg`) | Both names (Confirmed) | "Under one roof": confirm Satvik Bhoj is in the hotel building | Keep once confirmed; otherwise "Two restaurants: Simply Benares and Satvik Bhoj." |
| D2 | "On Zomato and Swiggy, Simply Benares is listed as “Hotel Runway Inn”." | Simply Benares, above the Zomato/Swiggy links (`copy/dine-2.jpg`) | Brief §6 and §15: listed as "Hotel Runway Inn" | Nothing | Keep (it explains why the links read "Hotel Runway Inn") |
| D3 | "The full menus of both restaurants, as printed. Choose a category to jump to it." | Menus section heading (`copy/dine-3.jpg`) | Both menus transcribed exactly (owner, 2026-12-03) | Nothing | Keep |
| D4 | "The chef’s hat symbol is reproduced from the printed menu, which does not explain it." | Under the Simply Benares menu (`copy/dine-4.jpg`) | Printed menu has no legend | See section 2 | See section 2 |
| D5 | "The star symbol is reproduced from the printed menu, which does not explain it." | Under the Satvik Bhoj menu (`copy/dine-5.jpg`) | Printed menu has no legend | See section 2. Note: this sentence does not mention the "BEST SELLER" badge | See section 2 |

D4 and D5 come from one sentence in `MenuBook.astro`, so they are counted once in the "12".

### Aqua Lounge

| # | Exact current wording | Where | Supporting facts | Needs your confirmation | Recommendation |
|---|---|---|---|---|---|
| A1 | "Up on the rooftop: the swimming pool, dining, and room for parties and celebrations." | Page introduction (`copy/aqua-lounge-1.jpg`) | Aqua Lounge spaces: Rooftop, Swimming pool, Dining, Parties and celebrations (Confirmed) | That the swimming pool itself is on the rooftop (the photographs suggest so; not stated as a fact) | Keep once confirmed; otherwise "Rooftop, swimming pool, dining, and parties and celebrations." |
| A2 | "Contact the hotel directly to plan a celebration. An enquiry is not a booking." | Plan a celebration (`copy/aqua-lounge-2.jpg`) | Brief §8: an enquiry is never a booking. Contacts Confirmed. Replaces the form-only fact while the Basin form is on hold | Nothing | Keep until the form exists; then the approved form wording replaces it |

### Gallery

| # | Exact current wording | Where | Supporting facts | Needs your confirmation | Recommendation |
|---|---|---|---|---|---|
| G1 | "The hotel, its rooms, its restaurants and Aqua Lounge, in photographs." | Page introduction (`copy/gallery-1.jpg`) | The 92 gallery photographs cover these categories | Nothing | Keep |

### About RI

| # | Exact current wording | Where | Supporting facts | Needs your confirmation | Recommendation |
|---|---|---|---|---|---|
| B1 | "Hotel Runway Inn is in Babatpur, Varanasi, India, where two restaurants, a rooftop Aqua Lounge and three room categories share one address." | Page introduction (`copy/about-1.jpg`) | Name, locality, restaurants, Aqua Lounge, categories, one confirmed address | Same as H2 (all at one address) | Keep once confirmed |

### Location & Contact

| # | Exact current wording | Where | Supporting facts | Needs your confirmation | Recommendation |
|---|---|---|---|---|---|
| L1 | "Once the location is confirmed, the map will load only when you choose to open it, so nothing is shared with a map provider before then." | Under the map placeholder (`copy/location-1.jpg`) | The click-to-load map is built and tested | Nothing, but the wording assumes the map is still pending | When the embed URL arrives (section 7), use: "The map loads only when you choose to open it, so nothing is shared with Google before then." |

---

## 2. Menu-symbol approval (Satvik Bhoj menu)

**Source:** `docs/owner-package/2026-12-03/03-Restaurant-Menus-and-Hours/source-menus/VEG-MENU-FINAL-2.pdf` (2 pages,
A4). The crops were rendered at 220 dpi. Overviews: `menu-symbols/page1-overview.jpg`, `page2-overview.jpg`.

### 2a. The star between Hara Bhara Kebab and Paneer Tikka: PDF page 1, Appetizer box

Evidence:
- Crop: `menu-symbols/p1-appetizer-context.jpg`.
- Text positions from the PDF:
  - "Hara Bhara Kebab": y = 649–666 pt
  - "Paneer Tikka": y = 666–682 pt
  - the star: drawn across the boundary of the two rows, to the right of the names

**What the page shows:** the other stars in the same box sit on or slightly below their own line:
- Chilli Paneer and Crispy Babycorn: on their line.
- Thai Paneer: slightly below its line.
- Veg Manchurian: overlapping its line.

This ambiguous star sits lower than Hara Bhara Kebab's text and level with the top of Paneer Tikka.

**Alternatives** (none implies a meaning):
1. **Paneer Tikka** (current site: `menu-symbols/site-satvik-appetizer.jpg`). Matches the downward offset of the other
   stars.
2. **Hara Bhara Kebab.**
3. **Neither**: show no star on either until the menu is reprinted.

### 2b. "BEST SELLER" badge: PDF page 2, Sizzler box

Evidence:
- Crop: `menu-symbols/p2-sizzler-best-seller.jpg`.
- The flame-style "BEST SELLER" badge is printed directly beneath "Veg Chinese Sizzler ☆ ₹590", the last item in
  the box, overlapping the box's lower edge.

**Alternatives:**
1. **Veg Chinese Sizzler** (current site: `menu-symbols/site-satvik-sizzler.jpg`, shown as a small "Best seller" tag).
2. **The Sizzler section as a whole.** Shown once beside the "Sizzler" heading instead of on one dish.
3. **Not shown.**

### 2c. Is "as printed, without explanation" viable?

Yes. Owner rule (2026-12-03): publish each menu's symbols exactly as supplied, and never invent their meanings.
The site therefore shows ☆ and the chef's hat with accessible names ("star symbol", "chef’s hat symbol") and no
meaning.

The only cost: a guest may wonder what they mean. That is why D4/D5 (section 1) currently says so. Your options:

| Option | Effect |
|---|---|
| a. Keep D4/D5 as written | Honest; slightly unusual on a menu |
| b. Delete D4/D5 | Symbols shown exactly as printed, with no note (as on the paper menu) |
| c. Give the meanings (e.g. if ☆ means "chef's recommendation") | Claude adds your exact words as a legend |

**Recommendation:** b if you have no meanings to give (it matches the printed menu). Otherwise c. If you keep a,
extend D5 to mention the "BEST SELLER" badge too.

---

## 3. Explore Varanasi

**Current** (`explore-varanasi/current-desktop.jpg`, `current-phone.jpg`):
- An empty, dashed frame labelled "[TBC: Licensed photograph of Varanasi]".
- Beside it: heading, draft paragraph H3 and the Travel Zone link.
- This is the weakest moment on the homepage: a large placeholder. The production gate blocks it.

| | A. Without a destination photograph | B. With a licensed Varanasi photograph |
|---|---|---|
| What it looks like | Simulated: `explore-varanasi/option-a-simulated-desktop.jpg`, `-phone.jpg`. A typographic band: heading, one paragraph, Travel Zone | The current layout with a photograph in the frame (subtle parallax, brief §6) |
| Visual effect | Quieter; the band reads as a pause between Dine and the footer. Loses the brief's "subtle parallax" | Strongest visual close to the page; restores parallax |
| Content rules | Nothing new to verify | Brief §6: a genuine photograph of a real place, properly licensed, never AI-generated (including licensed AI stock). Per-image record: source URL, creator, licence type, attribution wording, proof of licence. It must never imply the place is RI. A visible credit line is shown where the licence requires one (the component supports it) |
| Cost and effort | None | Licence fee or a free-licence photo (e.g. CC BY with attribution), sourced by you or with your approval. Claude does not choose, buy or download one without approval |
| Brief | Changes §6 ("Explore Varanasi with subtle parallax"): needs your decision | Meets §6 as written |

**Recommendation:** A for launch (no licence risk, no dependency), and B later if you find a photograph you like.
No travel recommendations, distances or claims are added in either option.

---

## 4. Colour system

### 4a. The 17 provisional tokens today

All 17 are colours carried over from the proof of concept. They are separate from the three approved brand colours,
which are unchanged.

**How to read the table:**
- "Uses" counts the CSS rules that use the token.
- **Contrast** is measured against the current page background `#111`. Lines need 3:1 only where they identify a
  control (WCAG 1.4.11).

| # | Token | Current value | Used for | Uses | Contrast |
|---|---|---|---|---|---|
| 1 | `--provisional-canvas` | `#111` | Page background, skip link | 2 | — (base) |
| 2 | `--provisional-raised` | `#1c1c1c` | Language menu surface (Phase 2) | 1 | Text 15.2:1 |
| 3 | `--provisional-text` | `#f2f2f2` | Body text, buttons, headings in the footer | 14 | 16.9:1 on `#111`; 12.8:1 on charcoal bands |
| 4 | `--provisional-muted` | `#b5b5b5` | Secondary text, labels, footer, draft flags | 25 | 9.2:1 on `#111`; 7.0:1 on charcoal |
| 5 | `--provisional-field` | `#151515` | Search field | 1 | Text 16.3:1 |
| 6 | `--provisional-preview-a` | `#2b2b2b` | Empty photo frames (TBC), menu preview frame | 2 | — |
| 7 | `--provisional-scrim-header` | black 55% | Header over the hero; hero text gradient | 2 | Keeps the white hero text legible |
| 8 | `--provisional-scrim-control` | black 35% | Header buttons over photographs | 2 | — |
| 9 | `--provisional-scrim-media` | black 45% | Lightbox buttons, photo credits, video control | 3 | — |
| 10 | `--provisional-line-faint` | white 15% | Footer dividers | 2 | 1.5:1 (decorative) |
| 11 | `--provisional-line` | white 20% | Menu rows, accordion, separators | 11 | 1.9:1 (decorative) |
| 12 | `--provisional-line-medium` | white 25% | Book a Stay and language popovers | 2 | 2.2:1 (decorative) |
| 13 | `--provisional-line-strong` | white 35% | Header button borders, TBC frames | 3 | 3.2:1 ✓ |
| 14 | `--provisional-line-control` | white 40% | Secondary buttons, search field, lightbox and menu close | 6 | 3.8:1 ✓ |
| 15 | `--provisional-line-media` | white 30% | Video control border (test fixture only) | 1 | 2.7:1 |
| 16 | `--provisional-hover` | white 12% | Hover fill on buttons (mouse only) | 3 | — |
| 17 | `--provisional-gold-track` | gold 14% | Loader ring track | 1 | — (decorative) |

### 4b. Proposed: one rule instead of 17 values

Every colour on the site would be one of the three brand colours, or a brand colour at a fixed opacity over the
surface beneath it. You approve the rule and ten named roles below; no new hues are introduced. Where a solid colour
is technically required (a popover must not be see-through), it is the exact blend of two brand colours, computed,
not chosen.

| Role (replaces) | Proposal 1: charcoal (recommended) | Contrast |
|---|---|---|
| Page background (1) | Charcoal `#2B2A28` | — |
| Section band (today's charcoal bands) | White 4% over charcoal (= `#333331`) | Text 12.7:1; secondary text 7.4:1 |
| Raised surface: popover, search field, empty frame (2, 5, 6) | White 6% over charcoal (= `#383735`) | Text 11.9:1; secondary text 7.0:1 |
| Text (3) | White | 14.3:1 on charcoal |
| Secondary text (4) | White 72% | 8.2:1 on charcoal; 7.0:1 on the raised surface |
| Divider (10, 11, 12) | White 16% | Decorative |
| Control border (13, 14, 15) | White 48% | 4.5:1 ✓ |
| Hover (16) | White 10% | — |
| Scrim over photographs (7, 8, 9) | Charcoal 55% (header/hero), 40% (controls) | Keeps the hero text legible |
| Accent track (17) | Gold 14% (unchanged) | — |
| Accent, focus, approved black overlay | Unchanged (gold, white, black menu overlay) | Gold on charcoal 7.3:1 |

Simulated screenshots, each with current / proposal 1 / proposal 2 side by side:
- `colour/compare-home-intro.jpg`
- `colour/compare-rooms.jpg`
- `colour/compare-dine-menu.jpg`

Full-size views, with the Book a Stay popover:
- `colour/current-*.jpg`
- `colour/proposal-1-charcoal-simulated-*.jpg`
- `colour/proposal-2-black-canvas-simulated-*.jpg`

**Proposal 1 (charcoal everywhere):**
- Warmer and closer to the logo, whose background is this charcoal.
- Less contrast between page and bands than today, so sections separate more gently.
- Every text pairing passes AA by a wide margin.

**Proposal 2 (black canvas, charcoal bands):**
- Almost identical to today's look (`#111` becomes black).
- It extends black beyond the menu overlay, where black is currently approved only.
- Same roles otherwise.

**Status (2026-12-03):** in the Decision 8 revision you referred to "the approved charcoal, champagne and white
colour system (Proposal 1)". It has **not** been applied, because that instruction was limited to Decision 8. One
word from you ("implement Proposal 1") is enough. Implementing it is a contained token change, re-tested for
contrast, as described below.

**Recommendation:** Proposal 1, because it uses only the three brand colours you listed. Choose Proposal 2 if you
prefer today's deeper contrast and approve black as the page background. Approving either replaces all 17 provisional
values and lifts the colour gate. Claude then implements it, re-runs the contrast tests and shows you the result
before anything else changes.

---

## 5. Homepage hero photograph

**Current:** `exterior-01-main-facade-daylight` (`hero/current-exterior-01-desktop.jpg`, `-phone.jpg`).

The hero screenshots in this section were taken before the Decision 8 revision, so they still show the old
rating line under the name. That line is now replaced by "View us on Google" (section 6); the photographs are
unaffected.

**Resolution:**
- The original is **1275 × 1020 px** (WebP, from the owner package). It cannot be made sharper without inventing
  detail.
- The hero fills the screen width, so the browser enlarges it:

| Screen | Enlargement |
|---|---|
| 1440 px wide | About 1.13× |
| 1440 px wide, high-density laptop | About 2.3× |
| 1920 px wide | About 1.5× |

- At 100% on a high-density laptop the sign and edges are visibly soft (`hero/current-1440-at-2x-crop-100pct.jpg`).
  On phones it looks fine.

**G20 décor:** a "G20" sign and a row of national flags under the entrance canopy (`hero/exterior-01-g20-and-flags-detail-100pct.jpg`, cropped from the original). They are small on desktop
and clearly visible on phones. They date the photograph to an event.

**Existing approved alternatives** (each simulated by swapping the image in the browser: `hero/alternative-*`):

| Photo | Size | Advantages | Disadvantages |
|---|---|---|---|
| exterior-02 (dusk façade) | 1360 × 808 | Lit canopy, atmospheric | **G20 sign and flags dominate on phones**; same softness |
| exterior-03 (night) | 1470 × 827 | Largest exterior; no G20 décor; dark sky keeps white text legible; sign lit | "RESTAURANT • CAFÉ • HANGOUT" wall sign (café and hangout are not confirmed facilities); a parked SUV; night only |
| exterior-04 (day, Aqua Lounge sign) | 1360 × 907 | Shows the Aqua Lounge signage | Out-of-focus leaves across the right side; busy behind the title; small flags still visible |

All exteriors are 1275–1470 px wide, so **none fixes the softness**. Only a new, larger original would.

**Recommendation:** keep exterior-01. It is the clearest full, daylit façade with the sign readable at every size;
the G20 décor is small on desktop. Second choice: exterior-03, if you accept the café/hangout sign. Best long-term:
a new daytime photograph of the façade, without event décor, at least 2400 px wide. The hero is not changed without
your approval.

---

## 6. Google trust element (revised by the owner, 2026-12-03)

**Your decision (Decision 8, revised):**
- No live Google rating or review-count integration.
- No paid service, API, subscription, third-party widget, scraping or external data-fetching.
- The trust element stays, as a static discovery link.

**Now implemented** (`src/components/GoogleTrust.astro`):
- A single-colour, Google-style "G" symbol in champagne.
- The words **"View us on Google"** (your wording), in white, footnote size, under the hotel name.
- A small external-link arrow.
- It opens the hotel's Google Business Profile **in a new tab**.
- **No** star rating, review count, figures or anything implying live data. The former rating and review-count
  facts are removed from the registry, and the tests fail if they ever return.

**Placeholder until the URL is verified:**
- Today the element is not a link. It shows "View us on Google" with a visible **[TBC: Google Business Profile
  link]** marker (`google/pending-state-current-desktop.jpg`, `-phone.jpg`).
- The production build refuses the placeholder, so the site cannot launch with it.
- No unverified URL is linked.

**How it will look once the URL is verified:** rendered in a temporary build with a dummy `https://example.com/`
address, which was never committed (`google/linked-state-dummy-url-desktop.jpg`, `-phone.jpg`; keyboard focus:
`google/linked-state-dummy-url-keyboard-focus-desktop.jpg`).

| Check | Result (Chromium) |
|---|---|
| Keyboard | Reachable by Tab; 3 px focus ring |
| Hover and focus | Underline in champagne and a 2 px arrow nudge. Hover is on mouse/trackpad only; no motion under reduced motion |
| Target size | 44 px tall |
| Screen readers | Name: "View us on Google: Hotel Runway Inn on Google (opens in a new tab)" |
| New tab | `target="_blank"`, `rel="noopener noreferrer"` |
| axe-core | 0 violations in the hero, both states, desktop and phone |
| QA suite | 188/188 in both states |

**The symbol:**
- It is a simple "G" drawn for this site, not Google's official multicolour logo.
- The official logo uses red, blue, yellow and green, which are outside the approved palette (red is explicitly not
  approved), and its use is governed by Google's brand terms.
- If you want the official logo instead, that is a separate decision.

**What you supply:** the verified profile URL. The candidate is the share link you provided,
`https://maps.app.goo.gl/t9U5QwQU57xqKirn8`. Open it on a phone and confirm it opens Hotel Runway Inn's own
Business Profile (section 7). Claude then sets the fact to Confirmed, and the element becomes the link.

**Colour:** the element uses only the brand colours (white text, champagne symbol and underline). It fits the
current site and Proposal 1 alike. Proposal 1 itself (section 4) has not been applied; that remains its own
decision.

---

## 7. Maps and directions

| Link | Where used | Status |
|---|---|---|
| `https://maps.app.goo.gl/ChyxZyH474ueMqEE8` (directions) | "Get directions" in the footer of every page and on Location & Contact (`location/address-and-directions-desktop.jpg`; map placeholder: `location/location-map-and-address-desktop.jpg`) | *Verify*. **Not verified.** It could not be opened from here (blocked host), and it is the first item the production build stops on |
| `https://maps.app.goo.gl/t9U5QwQU57xqKirn8` (Business Profile share link) | Not linked yet: the candidate for "View us on Google" (section 6) | *Not verified* |

**Check on your phone:** open each link.
- **Directions link:**
  - Opens Google Maps (app or browser).
  - The pin and name are Hotel Runway Inn.
  - The address shown is 16 GHA, Lal Bahadur Shastri International Airport, Babatpur, Varanasi, Uttar Pradesh
    221006.
  - The pin is at the hotel building, not the airport terminal.
  - "Directions" starts from your current location.
- **Share link:** opens the hotel's own Business Profile (its name, address and photos), not a different business. This is the URL the hero's "View us on Google" link will use.
- Reply "both correct", or send corrected links.

**Map embed** (Location page; the map stays blank until a visitor chooses to open it):
1. On a computer, open the hotel in Google Maps.
2. Choose Share → Embed a map → Copy HTML.
3. Send the `src` address from the copied code. It starts `https://www.google.com/maps/embed?pb=`.

Nothing else is needed. The site never loads Google until the visitor clicks. Without an embed URL, you could
approve launching with the directions link only (the frame would be removed).

---

## 8. Legal, privacy and data

**What the site collects today:**
- Nothing. No forms, no cookies, no analytics, no session recording, no third-party scripts (checked in the review).
- The search index is local.
- The map loads Google only after a click.
- External links (booking, Zomato, Swiggy, WhatsApp, Maps) leave the site.

| Item | Can be prepared technically | Needs your input | Needs the lawyer |
|---|---|---|---|
| Privacy Policy (shell page) | An accurate inventory of data flows: none today; map on click; form (Basin) and analytics only if approved later | Legal entity "Hotel Runway Inn" (Confirmed); privacy contact info@hotelrunwayinn.com (Confirmed); retention and processing purposes; any registration details | Full text and DPDP Act compliance |
| Cookie Policy (shell page) | Statement of current state: no cookies set. Google's cookies only if the map is opened | Whether analytics will ever be used (handoff: undecided) | Text |
| Terms & Conditions (shell page) | Structure: site use, external booking platforms, enquiries are not bookings, menu prices subject to change (approved disclaimer) | Any booking/cancellation terms to reference (bookings happen on the platforms) | Text |
| Analytics and consent (GA4, Clarity) | Disabled, enforced by the release gate. A consent banner can be built when needed | Whether to use analytics at all; management approval for launch | Consent wording |
| Basin enquiry form | Requirements and seven fields documented (`docs/basin-form-setup.md`). **Not built, not activated** | Approve a Basin plan and create the form (B1); spam method (B3) | Consent wording and privacy disclosure (B4) |
| Third-party tracking | None present | Confirm no Meta Pixel or other tracking is wanted | Disclosures, if any are added |

**Recommendation:**
- Launch without analytics and without the form.
- The Cookie Policy can then truthfully say the site sets no cookies (Google's apply only when the map is opened).
- This is the simplest position for the lawyer to review.

---

## 9. Booking platform verification

**Primary booking** (Book a Stay, every booking button, the footer; same tab; `booking/book-a-stay-primary.jpg`):

| Platform | URL | Verification history |
|---|---|---|
| MakeMyTrip | https://www.makemytrip.com/hotels/hotel_runway_inn-details-varanasi.html | Confirmed (brief §7) |
| Booking.com | https://www.booking.com/hotel/in/runwayinn.html | Confirmed (brief §7) |

**Footer only** ("More booking options"; new tab, `noopener noreferrer`; `booking/footer-more-booking-options.jpg`):

| Group | Platform | URL | Checked 2026-12-02 |
|---|---|---|---|
| Booking platforms | Agoda | https://www.agoda.com/hotel-runway-inn-h34475485/hotel/varanasi-in.html | Owner in a browser |
| | Goibibo | https://www.goibibo.com/hotels/runway-inn-hotel-in-varanasi-4510618858153716564/ | Owner in a browser |
| | Trip.com | https://www.trip.com/hotels/bahutara-hotel-detail-42252071/hotel-runway-inn/ | Claude |
| | Hotels.com | https://www.hotels.com/ho1353276032/hotel-runway-inn-varanasi-india/ | Owner in a browser |
| | ixigo | https://www.ixigo.com/hotels/hotel-runway-inn-in-varanasi-4850160-d | Claude |
| | Bag2Bag | https://bag2bag.in/hotels-stay/varanasi/babatpur/hotel-runway-inn | Claude |
| Price comparison | Trivago | https://www.trivago.in/en-IN/oar/hotel-runway-inn-varanasi?search=100-15463148 | Claude |
| | Skyscanner | https://www.skyscanner.co.in/hotels/india/varanasi-hotels/hotel-runway-inn/ht-200633787 | Owner in a browser |
| | Google Hotels | https://www.google.com/travel/hotels/entity/ChoIiNDuwsiN55DQARoNL2cvMTFoNm03dmZqZhAB | Claude |

**Re-verify shortly before launch (all eleven):**
- Each still opens Hotel Runway Inn, Babatpur.
- No link carries affiliate or partner tracking you have not agreed to. None carries tracking parameters today.

Two URLs deserve particular attention:
- **Trip.com:** the address contains "bahutara-hotel-detail". It resolved to the right hotel on 2026-12-02, but the
  slug looks generic.
- **Goibibo:** its name reads "runway-inn-hotel".

No re-check was possible in this session (most booking sites are blocked by this environment's network policy). No
provider is added or removed.

---

## 10. Production domain and hosting

**Current situation (checked 2026-12-03):**
- **Site address in the build:** `https://omc26.github.io/hotelrunwayinn/` (`astro.config.mjs`). Every canonical,
  sitemap and share URL uses it.
- **GitHub Pages:** not enabled. The repository `omc26/hotelrunwayinn` is private and GitHub reports `has_pages:
  false`, so the staging address is **not live**.
- **Deployment workflow** (`.github/workflows/deploy-pages.yml`): exists, manual trigger only. It has never been
  authorised to run.
- **Production domain:** undecided. The release audit warns on every check. The hotel already uses
  `hotelrunwayinn.com`: the poster prints www.hotelrunwayinn.com, and the email is info@hotelrunwayinn.com.
- **Nothing configured:** no domain, DNS, CNAME file, HTTPS certificate or redirect has been set up, and none will
  be without your instruction.

**Decisions you need to make:**
1. Use `hotelrunwayinn.com` (replacing the old website) or another domain.
2. Who manages its DNS. The change must keep the email (MX) records exactly as they are.
3. Hosting:
   - GitHub Pages on this private repository requires a GitHub plan that allows it. Check the account; Claude
     cannot see billing.
   - Or make the repository public.
   - Or choose other hosting.
4. Whether the old site's pages should redirect to the new ones.
5. When the deploy workflow may run, and from which branch.

---

## 11. Launch blockers (from `docs/production-readiness.md`)

Completed work is not repeated here.

| # | Blocker | Status | Evidence | Exact action | Who | Blocks launch |
|---|---|---|---|---|---|---|
| 1 | Draft copy (12 passages, section 1) | Pending owner approval | Gate counts the `<Draft>` passages | Approve/edit/delete each | Owner | Yes |
| 2 | Menu symbols (section 2) | Pending owner approval | Crops in `menu-symbols/` | Choose the placements; choose a, b or c | Owner | Yes (note D4/D5 is draft) |
| 3 | Menu page-by-page check | Pending owner approval | Transcription matched 163/163 and 97 items by script | Someone at the hotel compares the Dine page with both PDFs | Owner / staff | Yes |
| 4 | Explore Varanasi (section 3) | Pending owner approval | TBC frame | Choose A or B | Owner | Yes |
| 5 | Colour system (section 4) | Pending owner approval | Gate: 17 provisional tokens | Choose Proposal 1 or 2 | Owner | Yes |
| 6 | Google Business Profile URL (section 6) | Pending external verification | Static link built and tested; placeholder shown (fact `google.profile` TBC) | Phone-check the share link; confirm it is the hotel's profile | Owner | Yes |
| 7 | Directions link (section 7) | Pending external verification | *Verify*; first gate error | Phone check | Owner | Yes |
| 8 | Map embed (section 7) | Pending external verification | TBC | Send the embed `src`, or approve launch without a map | Owner | Yes |
| 9 | Legal pages (section 8) | Pending legal review | Shell pages; gate refuses them | Supply details; lawyer drafts/reviews | Owner + lawyer | Yes |
| 10 | Booking links re-check (section 9) | Pending external verification | Last checked 2026-12-02 | Re-open all 11 shortly before launch; confirm no affiliate terms | Owner | Yes |
| 11 | Domain, hosting, DNS (section 10) | Pending owner approval | Pages not enabled; host undecided | Decisions 1–5 | Owner | Yes |
| 12 | Firefox, Safari, real devices, screen readers | Pending external verification | All testing so far is Chromium-only | Test on devices; Claude fixes what is found | Tester | Yes |
| 13 | Live routing checks | Blocked (needs 11) | Not deployed | After an authorised deployment | Developer | Yes |
| 14 | Merge to main and deploy | Pending owner approval | Not authorised | Authorise once 1–13 are resolved | Owner | Yes |

**Optional (not blocking):**
- Hero choice (section 5).
- Robots.txt list review.
- Hindi decision.
- Basin form (on hold).

**Documentation note:** brief §7 still labels the address "*Verify*", although §15 recorded it as owner-confirmed on
2026-12-03 and the site treats it as Confirmed. Only the brief's wording is stale. It will be corrected with your next
brief update.

---

## 12. Decision summary

| # | Decision | Recommendation |
|---|---|---|
| 1 | Approve the 12 draft passages | Approve as written, except confirm "at the edge of Varanasi", "under one roof" (H2, D1, B1) and the rooftop pool (A1) |
| 2 | Star placement | Paneer Tikka |
| 3 | "BEST SELLER" placement | Veg Chinese Sizzler |
| 4 | Symbol note | Option b: no note, symbols as printed (unless you give meanings) |
| 5 | Explore Varanasi | A (no photograph) for launch |
| 6 | Colour system | Confirm "implement Proposal 1" (you referred to it as approved; not yet applied) |
| 7 | Hero | Keep exterior-01; a new large daytime façade photo later |
| 8 | Google trust element (revised) | Done as you directed: a static "View us on Google" link, no rating or count. You only verify the profile URL on a phone |
| 9 | Maps | Phone-check both links; send the embed `src` |
| 10 | Legal | Launch with no analytics and no form; instruct the lawyer |
| 11 | Booking links | Re-check all 11 shortly before launch |
| 12 | Domain and hosting | Choose domain, DNS owner, hosting plan and deploy trigger |

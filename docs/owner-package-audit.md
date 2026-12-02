# Owner content package audit (2026-12-03 package)

Source: `Hotel-Runway-Inn-Website-Content-FILLED1.zip`, supplied by the owner as the latest source of truth for
hotel content and photography. Audited 2026-12-03 against `PROJECT_BRIEF.md`, the fact registry and the site.

The package's own Markdown documents and both menu PDFs are kept unchanged in `docs/owner-package/2026-12-03/`
(the photographs are not duplicated there: the ones used are byte-identical copies in `src/assets/photos/originals/`,
each recording its original upload name and package path). Nothing in the package was renamed, edited, compressed
or deleted.

**Standing owner decisions for this package (conversation, 2026-12-03):** the two Satvik Bhoj images are the final,
complete Satvik Bhoj set; no videos will be supplied and low-resolution footage is never used; the Maharaja Luxury
Family Suite stays withdrawn; every existing brand, design, booking, technical and production rule stays in force.

## 1. Document inventory

All 16 Markdown documents and both PDFs were read in full.

| # | Document | Content | State |
|---|---|---|---|
| 1 | `README-FIRST.md` | Running log of owner decisions, 3 Dec 2026 | Authoritative log; some early sections superseded later in the same file (§4) |
| 2 | `02-Room-Details/ROOM-DETAILS-TEMPLATE.md` | Occupancy, beds, amenities, breakfast, pool, reservations | Confirmed; "conditions/restrictions" and photo filenames TBC |
| 3 | `03-…/MENU-SOURCE-REVIEW.md` | Menu sources, coverage, price differences, publication decision | Confirmed |
| 4 | `03-…/RESTAURANT-HOURS-TEMPLATE.md` | Hours and opening days for both restaurants, disclaimer | Confirmed |
| 5 | `04-…/HOTEL-LOCATION-TEMPLATE.md` | Address, maps links, check-in/out, ratings caveats | Confirmed, with Verify items (§4) |
| 6 | `05-…/ENQUIRY-TEMPLATE.md` | Aqua Lounge form, airport transfers, legal name, privacy contact, analytics | Mostly confirmed; confirmation wording is a draft |
| 7 | `06-…/APPROVAL-NOTES-TEMPLATE.md` | Page-by-page approval sheet | **Not an approval**: every page "Pending"; "Approved by" and date TBC |
| 8 | `07-…/README.md` | Licence requirements for Explore Varanasi photos | No destination photos supplied |
| 9–15 | `08-…/0N-*/IMAGE-INVENTORY.md` (7 files) | Per-category photo inventories | Read and reconciled in §2 |
| 16 | `09-…/FINAL-DEVELOPER-HANDOFF.md` | Consolidated implementation brief and pre-launch checklist | Authoritative summary; "not a launch approval" |
| PDF | `SIMPLY-BENARES-MENU-FINAL.pdf` | 10 pages, A4 (cover, 8 menu pages, back page) | Owner-confirmed final Simply Benares menu |
| PDF | `VEG-MENU-FINAL-2.pdf` | 2 pages, A4 | Owner-confirmed final Satvik Bhoj menu (despite Simply Benares artwork) |

## 2. Photography inventory

Checked by script (`sha256` of the bytes and of the decoded pixels, dimensions, format, metadata) and by eye.

| Category | Originals | Labelled copies | Formats | Exact duplicates | Not usable at web size |
|---|---:|---:|---|---|---|
| Hotel Exterior | 11 | 11 | 10 WebP, 1 JPEG | none | none |
| Premium Economy | 10 | 10 | 7 WebP, 3 JPEG | none | none |
| Business Class | 20 | 20 | 17 JPEG, 3 WebP | none byte-identical; see near-duplicate below | none |
| Junior Family Suite | 19 | 19 | 13 WebP, 6 JPEG | 4 (copies of Premium Economy ×3 and Business Class ×1) | none |
| Simply Benares | 29 | 29 | 27 WebP, 2 JPEG | none | 2 thumbnails, 141 × 101 |
| Satvik Bhoj | 2 | 2 | 2 JPEG | none | none |
| Aqua Lounge | 12 | 12 | 5 WebP, 4 AVIF, 3 JPEG | 3 (four AVIF files are one photograph) | none |
| **Total** | **103** | **103** | 65 WebP, 34 JPEG, 4 AVIF | 7 duplicate files | 2 |

- Every labelled copy is byte-identical to its original; every stated dimension in the inventories is correct.
- No file carries GPS location or camera metadata.
- **96 distinct photographs** (103 − 7 exact duplicates); **94 usable** (less the two thumbnails).

### Discrepancies found and resolved

| Item | Finding | Resolution |
|---|---|---|
| Simply Benares "18" vs 29 | The inventory's header ("18 images received", "IN PROGRESS") was written after the first batch and never updated. An 11-photo supplemental batch is appended lower down, and the file ends "29 original photos … COMPLETE". The folder holds 29 originals and 29 copies. | **29 is correct.** The "18" is a stale header, not missing photos. |
| Simply Benares thumbnails | `README-FIRST.md` mentions "one 141 × 101 pixel thumbnail"; there are **two** (`53653.jpg`, `4354356435.jpg`), different photographs. | Both kept in the package; neither is used (too small). |
| Aqua Lounge AVIF duplicates | The handoff says "three AVIF files are exact copies of the same pool image". **Four** AVIF files (04, 06, 07, 11) are the same photograph: one original plus three copies. The labels also differ ("seating area" vs "patio") for the same image. | Used once (as 04). |
| Business Class labels | Two labelled copies are numbered 10 (`…-10-patterned-rug-…webp.jpg`, which also has a double extension, and `…-10-wardrobe-safe-…`), although the gallery order calls the second one 20. | Package files left as they are. Library ids use the gallery-order numbers (`…-10-patterned-rug-…`, `…-20-wardrobe-safe-…`). |
| Kettle-tray near-duplicate | Business Class `5345435.jpg` is the same photograph as Premium Economy `8769896(1).webp`, re-encoded at a different size (perceptual match, not byte-identical). The same tray also appears in Junior Family Suite as an exact copy. | Shown once. Kettle trays are treated as a shared amenity image, not category-specific. |
| Cross-category bathrooms | Two Premium Economy bathroom photographs reappear byte-for-byte in Junior Family Suite. Which category they belong to is not stated. | Shown once, in Premium Economy, as supplied first. |

### Recommended use (applied in the site; the owner can change any of it)

| Website section | Photograph(s) | Why |
|---|---|---|
| Homepage hero | `exterior-01-main-facade-daylight` (1275 × 1020) | The package's suggested hero; the clearest full-façade view. Ambiguity: at 1275 px wide it is softer than ideal on large screens. A higher-resolution exterior would be better. |
| Homepage, Aqua Lounge band; Aqua Lounge opening (transparent header) | `aqua-lounge-04-swimming-pool-and-seating-area-day` (4500 × 3000) | The sharpest photograph in the package; shows the rooftop pool. |
| Homepage featured room (Business Class) and Rooms & Suites | One room overview per category: Business Class `…-01-primary-room-overview-daylight`, Premium Economy `…-04-bedroom-window-and-bed-view`, Junior Family Suite `…-02-two-bed-room-overview` | Widest, highest-resolution room views; each from its own category. |
| Dine: Simply Benares | `simply-benares-11-full-restaurant-interior-and-service-area` | Interior overview. |
| Dine: Satvik Bhoj | `satvik-bhoj-brand-banner` | Approved final asset. See the poster note below. |
| Gallery | All distinct, usable photographs, grouped exterior → rooms → Simply Benares → Satvik Bhoj → Aqua Lounge, following each inventory's suggested order | The owner's retention policy keeps every distinct photo available; the order is advisory. |

Flags, not removals:

- **Event-context exteriors**: `exterior-02`, `-08`, `-10` and `-11` show G20 branding or international flags. They are in the gallery and nowhere prominent.
- **The hero photograph** `exterior-01` also shows a small G20 sign and a row of flags at the entrance. It is still the package's recommended hero and the clearest full-façade view. The owner may prefer a newer exterior without event décor.
- **`simply-benares-01`** has "CHICKEN SIZZLER" and social icons printed on it. It is in the gallery only. The name is not used as a menu claim.
- **`simply-benares-27`** shows framed certificates. No claim is made from them.
- **`business-class-20`** shows a safe, an ironing board and an iron. These are not confirmed amenities, so the alt text describes the photo and nothing more.
- **Satvik Bhoj poster**: **approved for display exactly as supplied** (owner, 2026-12-03, in conversation), including all text, artwork and the printed phone numbers. It is shown whole in the Satvik Bhoj section of Dine: uncropped (a 1:1 frame, matching the 1600×1600 original), unedited, without rounded corners, and only scaled for responsive delivery. The original file is preserved unchanged (sha256-checked). It prints:
  - the name **"Satvik Bhojan"**
  - the tagline "An Airport Hotel"
  - advance-booking numbers **+91 88537 54446 / 75189 16666**

  The numbers are part of the artwork only. They are never turned into links and never listed as hotel contact details: they are not in the fact registry, and `tests/site.cjs` checks this. The alt text reproduces them as "printed" numbers so screen-reader users get the poster's content. The poster is not repeated in the gallery.
- **Satvik Bhoj banner**: it also reads "Satvik Bhojan". Owner, 2026-12-03: the official name is **Satvik Bhoj**. The banner and poster stay unchanged as approved final artwork, and their alt text describes them without the variant name.

## 3. Confirmed business facts (owner-confirmed in the package; now Confirmed in the registry)

- **Identity:** Hotel Runway Inn. Registered legal name: Hotel Runway Inn (no suffix). Address: 16 GHA, Lal Bahadur Shastri International Airport, Babatpur, Varanasi, Uttar Pradesh 221006, India.
- **Stays:**
  - Check-in 2:00 PM; check-out 12:00 PM. Early check-in and early check-out are each subject to availability.
  - Rooms: Premium Economy, Business Class (homepage featured) and Junior Family Suite. Each takes 2–3 guests.
  - Beds: king-size and queen-size beds are available; configurations vary by room and are subject to availability. No dimensions are published.
  - Ten shared amenities: air conditioning, free Wi-Fi, television, wardrobe, attached bathroom, hot and cold water, room service, electric kettle, daily housekeeping, swimming pool access.
  - Not published: room areas and room rates.
  - Breakfast is not included with every booking; it can be bought separately and the price varies.
- **Pool:**
  - Complimentary with a room booking; open 24 hours.
  - **No lifeguard on duty.**
  - No age restriction; children must be accompanied and supervised by an adult.
  - Non-residents only by prior arrangement and hotel confirmation.
- **Restaurants:**
  - Simply Benares is the main multicuisine restaurant; Satvik Bhoj is fully vegetarian.
  - Both serve breakfast 7:00 AM–11:00 AM and lunch 12:00 PM–2:00 PM; dinner from 6:30 PM, last order 10:00 PM.
  - Both are open every day, including public holidays.
- **Menus:**
  - Publish each outlet's own PDF exactly, with its own tax/service note and the approved disclaimer.
  - Satvik Bhoj's printed ratings may be shown as restaurant ratings, with "Ratings are subject to change".
- **Airport transfers:** chargeable, by prior enquiry and hotel confirmation, using the existing hotel numbers.
- **Aqua Lounge:**
  - Party enquiries: +91 93058 04900, with a same-day response.
  - Seven form fields: name, phone number, email address, event date, event type, number of guests, special requests.
  - Basin is the form backend; both notification addresses are set. The form stays on hold (owner).
- **Other:**
  - Privacy requests go to info@hotelrunwayinn.com.
  - Reservations are made only through external platforms; there is no on-site booking.

## 4. Conflicts, discrepancies and unresolved information

| # | Item | Sources | Status / what was done |
|---|---|---|---|
| 1 | Satvik Bhoj vs **"Satvik Bhojan"** | Brief and all package text say Satvik Bhoj; both Satvik Bhoj images read "Satvik Bhojan" | **Resolved (owner, 2026-12-03):** the official name is **Satvik Bhoj**, used for every public-facing name (headings, navigation, copy, metadata, structured data, alt text). The banner and poster are approved final artwork and stay unchanged although they read "Satvik Bhojan". `tests/site.cjs` fails any built page containing "Bhojan". |
| 2 | Poster phone numbers +91 88537 54446 / 75189 16666 | Satvik Bhoj poster only | **Resolved (owner, 2026-12-03):** the poster is displayed as supplied, numbers included. They are not hotel contacts: never linked, never in the registry (§2). |
| 3 | "An Airport Hotel" tagline | Poster, Simply Benares menu back page | Not adopted as site copy (not in the brief). |
| 4 | ☆ marks and a "BEST SELLER" badge (Satvik Bhoj); chef's-hat icons (Simply Benares) | Menu PDFs; no legend explains them | Reproduced as printed, with a note that the printed menu does not explain them. **Owner to supply meanings** if they should be explained. |
| 5 | Tax note wording | Handoff: "government tax"; Simply Benares PDF prints "**TAX APPLICABLE ON ALL ITEMS"; Satvik Bhoj PDF "**GOVT TAX APPLICABLE ON ALL ITEMS" | Each menu shows its own printed wording. |
| 6 | Vegetarian dishes priced differently in the two menus (e.g. Poha ₹125 / ₹160) | MENU-SOURCE-REVIEW | Expected: separate outlets. No price transferred. |
| 7 | Source spellings ("Sepcial", "PASION", "GHOSTH", "TAKDA", "najakat"/"Nazakat") and "Kofta Curry" described as clay-oven paneer | Simply Benares PDF | Reproduced exactly (owner: never silently correct). Owner may correct at source. |
| 8 | "Margarita", "Americano", "Bloody Mary", "Old Fashion", "Mai Tai" listed under MOCKTAILS | Simply Benares PDF | Kept under Mocktails as printed; not recategorised. |
| 9 | Check-out 12:00 PM vs Google's 11:00 AM | Owner vs Google Travel | Owner value used. |
| 10 | "16 GH" vs "16 GHA" | Old website vs owner | 16 GHA used. |
| 11 | Airport walking time ("7-minute walk" on Google) and distance | Google listing; owner says do not publish | Not published. The approved wording "the airport is within walking distance" stays. |
| 12 | Hotel Google rating 4.1 / 1,476 (another snapshot 1,440) | Indexed search results only | **Not used.** The hero trust line stays TBC until a dated reading of the live profile exists. |
| 13 | Both Google Maps short links | Owner-provided; destinations not inspected | Directions link stays *Verify*. The share link is recorded and not used; the map embed stays TBC. |
| 14 | Website language (English only vs English + Hindi) | Handoff §6: undecided | No change: English Phase 1; Hindi stays gated (Phase 2). |
| 15 | Bed mapping per category | README: "exact category-to-bed mapping … TBC" | Only the general bed statement is published. |
| 16 | Other pool rules | README: "Other guest-use rules remain TBC" | Nothing further published. |
| 17 | Who handles Aqua Lounge enquiries internally | Enquiry template: TBC | Not needed for the page. |
| 18 | Aqua Lounge confirmation message wording | Enquiry template: "draft; owner approval required" | Recorded for the future form; not used (form on hold). |
| 19 | Owner's 7 form fields vs the earlier recommended minimal form | Enquiry template vs `docs/basin-form-setup.md` §3 | **Owner fields win**; the Basin doc is updated. |
| 20 | Superseded text within the package | README "Still required: approved photos/videos" and "booking-platform names and links not yet supplied"; Room template header still mentions area ranges | Treated as superseded by later entries and the handoff. |
| 21 | Affiliate/partner status of booking links | Handoff checklist | Links carry no tracking parameters; the owner confirms partner status before launch. |
| 22 | Approval template | All pages "Pending" | **Not** treated as copy approval: every `<Draft>` stays. |
| 23 | Analytics/tracking tools | Owner unsure | GA4 and Clarity stay disabled; no tracking claims are made. |

## 5. Integrated now

- **Facts** (registry → pages, footer, structured data):
  - everything in §3
  - copyright line from the legal name
  - the confirmed address in the footer, Location & Contact and JSON-LD
  - check-in/out with the early-arrival notes
  - shared room facts, breakfast, and pool rules with the explicit lifeguard notice
  - both restaurants' hours and opening days
  - airport-transfer wording plus the existing hotel numbers
  - Aqua Lounge response time
  - Business Class as the single featured room
- **Photographs** (§2):
  - the homepage hero (the placeholder image and placeholder video are removed from the homepage)
  - the room, restaurant and Aqua Lounge slots, so Aqua Lounge's transparent header is now active
  - the full gallery with the lightbox
- **Menus:** both menus are transcribed exactly into `src/menus/index.ts` from their own PDFs, with markers, notes, the disclaimer and the Satvik Bhoj restaurant ratings.
  - Mechanical check against the PDF text: Simply Benares 163 of 163 printed prices match (as a multiset); Satvik Bhoj
    97 items match, and the one extra "₹425" in its text is the promotional badge on the thali photograph (same price
    as Veg Special Thali), not a separate item.
  - Symbols: 26 chef's hats (Simply Benares), 21 stars and one "BEST SELLER" badge (Satvik Bhoj), each where printed.
    The two ambiguous placements (#4) carry a source note in the data.
  - Shown as printed: dish names in Simply Benares capitals; Veg/Non-veg markers as text (never colour alone).
  - No menu PDF download is offered. The Satvik Bhoj PDF carries Simply Benares artwork, so offering it as a
    download would confuse guests. `dine.menuPdf` stays TBC (optional).
  - Draft note under each menu: the symbols are reproduced from the printed menu, which does not explain them.

## 6. Remaining production blockers (gates stay in force)

1. **Owner content decisions:**
   - the Satvik Bhoj name (#1) is resolved (Satvik Bhoj); the poster (#2) is approved and displayed
   - meanings of the menu symbols, if wanted (#4)
   - approval of every `<Draft>` passage, page by page
2. **Verification before launch:**
   - the live Google rating and count, with a dated screenshot
   - both Maps short links opened on a device
   - the map embed URL
   - menu transcription checked against both PDFs, page by page
3. **Launch-stage items already recorded:**
   - legal pages and the lawyer's review
   - consent/analytics inventory
   - the Basin form (on hold)
   - the 17 provisional colour tokens
   - real-browser and screen-reader testing
   - the production domain

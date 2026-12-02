# Hotel Runway Inn (RI): Project Brief

The detailed, approved requirements for the Hotel Runway Inn website. `CLAUDE.md` holds the
authority hierarchy, the critical restrictions and the development status. This brief holds
everything else.

**Fact status labels used here:**

- **Confirmed:** owner-approved. Publish as written.
- ***Verify*:** taken from a source, or marked "verify" by the owner. It must be checked against
  current official information before the public launch. It may be shown on staging.
- **TBC:** unresolved (§16). Never publish a guess.

## 1. Project

- Website for **Hotel Runway Inn** ("RI"), Babatpur, Varanasi, India.
- Public trading name: Hotel Runway Inn.
- Repository: `omc26/hotelrunwayinn` (private, GitHub Pro).

## 2. Brand (confirmed)

- **Logo:** the original RI logo, completely unchanged. Do not redraw, recolour, re-typeset, crop,
  distort, add effects to, or approximate it with text or SVG.
- **Typography (Latin script): Montserrat throughout.** Headings use SemiBold/Bold, body Regular,
  navigation Medium, buttons SemiBold.
- **Hindi (Devanagari):** use a compatible Devanagari companion font, chosen after visual testing
  against Montserrat. This choice is TBC.
- **Colour:** only colours sampled from the original RI logo asset, plus white. The observed
  palette is black/charcoal, champagne gold and red. **Do not invent hex values.** Sample them from
  the original file, then record them here as tokens. Every text/background pair must meet
  WCAG 2.2 AA contrast.
- **Imagery:** genuine, owner-approved RI photographs and videos from RI's Google Business Profile
  only. No AI-generated, stock-as-RI or otherwise fabricated hotel imagery.

## 3. Approved design references (confirmed)

These are for inspiration only. **Do not copy their layouts, code, copy, imagery, logos or other
assets.** RI's brand rules (§2) always apply.

| Reference | What to take from it |
|---|---|
| Casa Momo | The loading animation, and the continuous logo transition from loader to header |
| Red Dot Tours | Editorial storytelling on the homepage, and immersive scrolling |
| Hotel 6000 | The full-screen navigation, with contextual image previews |
| Story Hero | A single, understated Google trust element inside the hero |

## 4. Structure and navigation (confirmed)

- **Pages:** Homepage · Rooms & Suites · Dine · Aqua Lounge · Gallery · About RI · Location & Contact.
- **Language rollout (confirmed): English first, Hindi second.**
  - **Phase 1: English only.** The header shows "ENG" as small, restrained, static uppercase text,
    with no pill or background. It is not a control. No Hindi pages, Hindi links, `hreflang`
    alternates or Hindi search index are published.
  - **Phase 2: complete Hindi support** at `/hi/`. A single dropdown language selector shows the
    current language, ENG or हिन्दी.
  - **Incomplete Hindi content must never be published.** Hindi goes live only when every page is
    complete and keeps every fact from the English (§13).
  - Hindi requirements elsewhere in this brief apply from Phase 2: the Devanagari font (§2),
    Hindi search (§4), bilingual tags and metadata (§9), Hindi alt text (§10) and translation (§13).
- **Header:** transparent over the homepage hero, charcoal after scrolling. A **Book a Stay** dropdown
  links to MMT and Booking.com.
- **Header controls (confirmed):**
  - **Language (Phase 1):** "ENG" as small, static uppercase text, with no pill or background. It is
    not interactive. The Phase 2 dropdown is described under Language rollout below.
  - **Menu trigger:** a hamburger icon only, with no visible text, and a 44×44px touch target. Its
    accessible label (`aria-label`) changes with the menu state: "Open menu" when closed, "Close menu"
    when open. No visible text label and no tooltip (no `title` attribute). It keeps full keyboard
    support and a visible focus indicator.
- **Desktop menu:** full-screen black overlay with white typography, champagne details, and a
  contextual image preview on the right.
- **Mobile menu:** image-led, with a photograph above and subpage links below.
- **Search:** site-wide search covering rooms, restaurants, menu items, facilities and general
  information, in both English and Hindi. Search is accessible **only inside the navigation menu**.
- **Footer:** normal and understated. It holds the logo, navigation, contact details, address, Google
  Maps directions, MMT, Booking.com and legal links. **No closing booking banner or section** anywhere.

## 5. Loading, motion and media (confirmed)

- **Loader:** a black screen with the unchanged RI logo centred. No text, percentage or horizontal
  bar. A radial champagne-gold indicator reflects **actual** asset readiness, never a fake timer.
- The page becomes usable before the animation finishes.
- **The loading overlay must not block interaction once the page is usable.** While the logo
  transition finishes, the overlay must not intercept pointer, touch, scroll or keyboard input. It
  must not trap or steal focus, and it must not hide the page from assistive technology.
- The **same** logo element then slides from the centre to its header position. It does not fade
  out, and there is never a second copy.
- Priority images load before video. **Video never blocks usability.**
- **Autoplay video** is always muted, has a discreet pause/resume control, and respects
  `prefers-reduced-motion`. When reduced motion is set, it does not autoplay and shows a still frame.
- **Hero video control (confirmed):** bottom-left, 44×44px, icon-only with no visible text. It shows a
  pause icon while the video plays and a play icon while it is paused. Its accessible label
  (`aria-label`) changes with the state: "Pause background video" or "Play background video". No
  tooltip (no `title` attribute), so no visible text appears.
- **Page transitions:** subtle for ordinary navigation. Cinematic transitions are only for selected
  major sections, which are TBC.
- **Scrolling:** smooth, with no forced scroll lock and no aggressive snapping.
- **Reduced motion:** honour `prefers-reduced-motion` everywhere. The loader, transitions and
  parallax fall back to gentle fades or static states.
- **Hover:** hover effects apply only to mouse/trackpad devices
  (`@media (hover:hover) and (pointer:fine)`). Touch devices use tap interactions and never depend
  on hover.

### Logo-transition fallbacks (confirmed)

1. **Preferred behaviour:** the same original RI logo element moves continuously from the centre
   of the loading screen to the top-left header, scaling proportionally. It is never duplicated.
2. **Reduced motion:** the slide and scale animation is disabled. The loading screen fades away
   naturally, and the original logo appears statically in its final header position, with no
   entrance animation.
3. **JavaScript unavailable:** no blocking loading overlay is shown. The normal page and the static
   header logo stay visible and fully usable.
4. **JavaScript loads late:** the page stays usable. Interaction never waits for the loader script
   or the animation.
5. **Browser doesn't support page transitions:** normal page navigation is used, with the header
   logo already in its correct static position.
6. **Transition fails or looks unreliable:** it is disabled and the static-header fallback is used.
   Never sacrifice usability or visual stability to keep the animation.
7. **Never show two visible logos at the same time.**

## 6. Pages (confirmed)

### Homepage, in this order
1. **Full-screen hero.** A cinematic sequence of genuine hotel spaces if the footage is good enough,
   otherwise the strongest exterior photograph. It contains one small Google rating and review-count
   element that must not compete with the visual. The figures are *Verify*, taken from the live
   Google Business Profile.
2. A short editorial introduction.
3. A rooms showcase: two featured rooms, with links to all four. This is the **current preferred
   direction** (owner: "B prob"), not permanently locked.
4. Aqua Lounge, placed immediately after rooms.
5. Dining: Simply Benares featured prominently, Satvik Bhoj secondary.
6. Explore Varanasi with subtle parallax. Purvanchal is secondary. Travel Zone is introduced within
   this section, not as its own homepage section.
7. Normal footer.

### Rooms & Suites
- One page with an accordion. Opening one room closes the one previously open.
- Show **approximate area ranges only**. Never show length × width.
- All area ranges are approximate and *Verify*. They are derived from several platforms and must be
  verified before the public launch.

| Room | Approx. area (*Verify*) |
|---|---|
| Premium Economy | ~150–215 sq ft |
| Business Class | ~210–240 sq ft |
| Junior Family Suite *(category name: Verify)* | ~144–288 sq ft |
| Maharaja Luxury Family Suite | ~431–518 sq ft |

- **No accommodation tariffs, room rates, starting prices or discounts** on the initial website.
- Occupancy, bed configurations, amenities and inclusions are TBC (§16).

### Dine
- One combined page with a continuous menu layout and category navigation. The full menu is
  browsable online, with an optional downloadable PDF.
- **Simply Benares** is the main multicuisine restaurant.
  - Hours (*Verify*): breakfast 7–11 AM, lunch 12–2 PM, dinner from 6:30 PM, last order 10 PM.
- **Satvik Bhoj** is fully vegetarian.
- **RI's website has no ordering system** of its own: no cart, checkout, payment or restaurant
  enquiry form. It only provides external links to the delivery platforms. Both links are for
  **Simply Benares**, which is listed on the platforms as "Hotel Runway Inn":
  - Zomato: https://www.zomato.com/varanasi/hotel-runway-inn-babatpur/order
  - Swiggy: https://www.swiggy.com/city/varanasi/hotel-runway-inn-sagunha-babatpur-rest1111969
- Delivery coverage is limited. **Never guarantee delivery.**
- Calls and WhatsApp use the RI mobile number (§7).
- Copy menu items, prices and dietary markers exactly from the approved source.
- **Menu prices** for Simply Benares and Satvik Bhoj may be shown, but only when sourced from the
  current approved menus.

### Aqua Lounge
- Opens with a full-bleed photograph of the rooftop/swimming pool.
- Covers the rooftop, swimming pool, dining, and parties and celebrations.
- **The pool is not open to non-residents without restriction.** Prior arrangement and hotel
  confirmation are required.
- **Airport pickup/drop is available only after prior enquiry and confirmation.**
- One party enquiry form (§8). Submitting it is an enquiry, not a booking.

### Gallery
- Editorial masonry layout.
- Full-screen lightbox with previous/next, swipe on mobile and full keyboard support.
- Subtle hover zoom on mouse/trackpad devices only. Touch devices open the lightbox with a tap.

### About RI
- Hotel Runway Inn comes first. Travel Zone is introduced secondarily: the same owners run both
  businesses, and Travel Zone was their first venture.
- **Travel Zone services (confirmed):**
  - Spiritual experiences and darshans across Purvanchal
  - Flight bookings
  - Visa assistance
  - Group travel
  - Tours and sightseeing
  - Transportation
  - Travel planning
- **Travel Zone contact:** direct options only.
  - Call: +91 94153 02919 (`tel:+919415302919`)
  - WhatsApp: https://wa.me/919415302919
  - Email: travelzonetours@gmail.com (`mailto:travelzonetours@gmail.com`)
- **Do not link Travel Zone's current website** anywhere on the RI site.
- **No numerical claims about Travel Zone.** No years, trip counts, client numbers or similar.

### Location & Contact
- One large interactive map (never two). It must comply with §11 privacy rules.
- The airport is within walking distance. The exact distance and route are *Verify* before publishing.
- Airport transfer enquiry information is kept separate from other enquiries.

## 7. Contact and booking details (confirmed)

**Every published telephone number uses a `tel:` link** in E.164 format.

| Purpose | Value | Link |
|---|---|---|
| RI mobile (main, restaurant calls) | +91 93058 04900 | `tel:+919305804900` |
| WhatsApp (new chat) | +91 93058 04900 | https://wa.me/919305804900 |
| Manager Operations | +91 94152 26003 | `tel:+919415226003` |
| Landlines | +91 542 2622384 · +91 542 2623100 | `tel:+915422622384` · `tel:+915422623100` |
| Travel Zone (no website link) | +91 94153 02919 | `tel:+919415302919` · https://wa.me/919415302919 |
| General email | info@hotelrunwayinn.com | |
| Reservations email | bookings.runwayinn@gmail.com | |
| MakeMyTrip | | https://www.makemytrip.com/hotels/hotel_runway_inn-details-varanasi.html |
| Booking.com | | https://www.booking.com/hotel/in/runwayinn.html |

- **Address (*Verify*):** check it against both the existing official website and the Google
  Business Profile. If they conflict, flag the discrepancy and do not guess. The same address must
  be used in the footer, on the contact page and in the structured data.
- Keep any other usable contact details from the existing official website. These are *Verify*:
  capture them, check them, and add them here before publishing.

## 8. Enquiries (confirmed)

- **Aqua Lounge party form.** Backend: **Basin**. It notifies **both** info@hotelrunwayinn.com and
  bookings.runwayinn@gmail.com.
- Copy and confirmation messages state that the submission is an **enquiry, not a confirmed
  reservation**.
- Required: a consent checkbox, a privacy disclosure linked to the Privacy Policy, spam protection,
  and accessible inline validation, error and success states.
- Collect only the fields the enquiry needs. The exact fields, and any response-time commitment,
  are TBC (§16). Never state a response time until one is approved.
- Form values never go to analytics or session recordings (§11).

## 9. SEO and AI crawlers (confirmed)

- Google indexing is **enabled from staging**.
- Required: semantic HTML (one `h1` per page); structured data populated only from Confirmed or
  Verified facts; `sitemap.xml` (including the Hindi versions from Phase 2); `robots.txt`; an optional
  `llms.txt`.
- **Bilingual tags (Phase 2, when Hindi is published):**
  - Each English and Hindi page has a self-referencing canonical.
  - Reciprocal `hreflang` (`en`, `hi`, plus `x-default`) uses absolute URLs.
  - Titles, descriptions and Open Graph tags exist for each language.
- **Allow:** Googlebot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User.
- **Block (AI training):** GPTBot, ClaudeBot, Google-Extended, and other training crawlers.
- Never claim that `robots.txt` guarantees enforcement. It is a voluntary signal.

## 10. Accessibility (confirmed: WCAG 2.2 AA)

- **Target: WCAG 2.2 AA** across the whole site. Review with `accessibility-audit`.
- Requirements:
  - Keyboard access to everything, including the menu overlay, dropdowns, accordion and lightbox.
  - Visible focus that is never hidden by the header.
  - Focus is trapped and then restored correctly in overlays and the lightbox. The loading overlay
    never traps focus (§5).
  - Alt text in both languages, and correct `lang` attributes (`en`/`hi`).
  - No zoom lock, and touch targets of at least 44×44 px.
  - Honour `prefers-reduced-motion`, `prefers-reduced-transparency` and `prefers-contrast`.
- Video controls follow §5. Hover rules follow §5.

## 11. Privacy, analytics and legal (confirmed)

- **Jurisdiction:** India. Draft privacy content with India's Digital Personal Data Protection Act,
  2023 in mind, subject to legal review.
- **Analytics:** the GA4 and Microsoft Clarity architecture may be prepared, but both stay
  **completely disabled** during review and staging, with no scripts loaded. They are activated only
  after management approves the public launch **and** consent and privacy controls are in place.
- **What analytics and recordings must exclude:**
  - Clarity must mask, or exclude entirely, every enquiry form (all fields, including free text),
    all personal information (names, phone numbers, emails, dates, messages), and the
    navigation-menu search input and its queries. Use Clarity's strict masking or element-level
    masking for these.
  - GA4 must not collect form values, personal information or search terms. That includes
    site-search query parameters and URL parameters that carry personal data.
- Third-party embeds (map, video, fonts, widgets) must not send visitor data before it is
  appropriate. Prefer self-hosting or click-to-load.
- **Required pages:** Privacy Policy, Cookie Policy, Terms & Conditions.
- **Final legal review by an Indian lawyer** is required before the public launch.

## 12. Staging and production migration (confirmed)

- The repository is private on **GitHub Pro**, and the approved skills are merged into `main`.
- Staging is a **temporary public GitHub Pages review deployment** with indexing enabled and
  analytics disabled.
- **GitHub Pages project sub-path handling is mandatory.** Every internal link, asset, font, map,
  sitemap entry, canonical and `hreflang` URL must resolve correctly under the repository sub-path.
  Never hard-code a root `/` base.
- **Production migration:** keep staging indexable until the migration happens. At migration, move
  canonicals and `hreflang` to the production domain and add appropriate redirects from the staging
  URLs. Do not disable staging indexing early. The redirect method depends on the deployment
  configuration (TBC).

## 13. Content-handling rules

- `ux-writing` may polish interface copy. It never changes Confirmed facts, menu text, restrictions
  or contact data.
- **Hindi translations keep every factual detail from the English**, including names, numbers,
  areas, hours, restrictions, conditions and contacts. The wording may differ naturally, but no
  fact may be added, dropped or softened.

## 14. Phase 2 considerations (not approved for implementation)

- **WebMCP / OpenAPI agent actions:** in future, expose structured actions to AI agents, such as
  availability or booking. This is a consideration only, and becomes relevant **only after a real
  booking backend exists**. Do not build, stub, describe or advertise agent actions, endpoints or
  schemas in Phase 1. Phase 1 is limited to the structured data and `llms.txt` in §9.

## 15. Owner decision log

Format: date — decision.

- **2026-12-02** — Initial planning approved. Covers brand, structure, navigation, loading/motion,
  page content, contacts, enquiries, SEO/AI crawler policy, analytics gating, legal requirements
  and staging, as recorded in §2–§12.
- **2026-12-02** — Authority hierarchy: owner first, Apple Design primary, other skills secondary.
- **2026-12-02** — Additions confirmed:
  - WCAG 2.2 AA target.
  - Hover only on mouse/trackpad; tap on touch.
  - `tel:` links for all numbers.
  - `hreflang` and canonical tags.
  - Hindi factual parity.
  - Autoplay video rules.
  - Mandatory GitHub Pages sub-path handling.
  - Staging stays indexable, with canonicals and redirects at production migration.
  - Basin for the party form.
  - GitHub Pro.
  - Address verified against the official website and Google Business Profile.
- **2026-12-02** — Technology stack not yet selected. Implementation is blocked until an
  architecture decision is logged here.
- **2026-12-02** — Brief restructured and additions confirmed:
  - Four design references, for inspiration only.
  - Travel Zone services.
  - No ordering system on RI's own site.
  - The loading overlay must not block interaction.
  - Clarity and GA4 exclusions.
  - WebMCP/OpenAPI deferred to Phase 2.
- **2026-12-02** — **Architecture decision: Astro static site, approved with these conditions:**
  1. Astro with static generation.
  2. English URLs at `/` and Hindi URLs at `/hi/` (`defaultLocale: en`, `prefixDefaultLocale: false`).
  3. Deployment to GitHub Pages through GitHub Actions, with correct `/hotelrunwayinn` base-path
     handling.
  4. No UI framework by default. Use semantic native HTML and lightweight JavaScript.
  5. CSS and WAAPI first for animation. Motion (plain JavaScript) only when genuinely needed.
  6. Pagefind for multilingual search. Hindi indexing and search quality must be tested.
  7. PhotoSwipe is to be tested against a custom native-dialog lightbox before the gallery
     implementation is chosen.
  8. Astro's optimised image pipeline for approved local photographs. Video is handled
     separately and never blocks usability.
  9. Native popovers and dialogs get full accessibility testing. Do not assume native APIs
     alone solve every interaction requirement.
  10. No React, Base UI, GSAP or additional animation libraries without a demonstrated need and
      the owner's approval.

  Implementation has not started. It begins only when the owner explicitly says so.
- **2026-12-02** — **Language rollout: English first, Hindi second.** Phase 1 is English-only, with a
  static "ENG" indicator in the header. Phase 2 introduces complete Hindi support, with a single
  dropdown showing ENG or हिन्दी. Incomplete Hindi content is never published. The URL structure
  (`/` and `/hi/`) from the architecture decision is kept for Phase 2.

## 16. Unresolved items (TBC)

1. ~~Architecture/technology stack.~~ **Resolved 2026-12-02:** Astro static site (§15). Still to
   be tested: Pagefind's Hindi quality, the gallery lightbox (PhotoSwipe or custom native
   dialog), and native popover/dialog accessibility.
2. **Registered legal entity and data fiduciary identity.**
3. **Production domain** and the redirect method for production migration. The GitHub Pages
   build method is resolved: GitHub Actions (§15).
4. **Devanagari companion font** (Phase 2). Chosen after visual testing.
5. **Colour hex tokens.** To be sampled from the original logo file, which must be supplied to the repo.
6. **Junior Family Suite category name.**
7. **Airport walking distance and route.**
8. **Simply Benares hours.** Check against current official information.
9. **Google rating and review count** shown in the hero.
10. **Approved media set** from the Google Business Profile, and whether the hero footage is good
    enough for a cinematic sequence.
11. **Which major sections get cinematic transitions.**
12. **Menu source files** for Simply Benares and Satvik Bhoj.
13. **Street address**, verified against the official website and Google Business Profile, and any
    other contact details kept from the existing website.
14. **Legal page content and the Indian lawyer's review.**
15. **Room occupancy and bed configurations.**
16. **Verified room amenities and inclusions.**
17. **Hotel check-in and check-out times.**
18. **Exact Aqua Lounge enquiry form fields**, and any response-time commitment.
19. **Phase 2 Hindi timing**, and who translates and approves the Hindi content.

## 17. Technical POC validation

The proof of concept is on branch `claude/ri-astro-poc`, with neutral placeholders only.

| Build | Result |
|---|---|
| English-only (Phase 1) | 72/72 automated checks passed, on two runs |
| With Hindi enabled (Phase 2) | 86/86 automated checks passed, on two runs |

- **Tested:** Chromium only, on desktop and on an emulated iPhone 13.
- **Outstanding:**
  - Safari and Firefox testing, including on a real iPhone.
  - Real screen-reader testing (VoiceOver, TalkBack, NVDA).
- **Hindi search trade-off:** Pagefind runs with `exactDiacritics` enabled. Without it, Hindi vowel
  signs are ignored and searches over-match (for example, "सैर" also matched "सारी"). With it,
  results are precise, but inflected forms no longer match: "पुस्तकें" does not find "पुस्तकों".
  This must be reviewed with real Hindi content in Phase 2.

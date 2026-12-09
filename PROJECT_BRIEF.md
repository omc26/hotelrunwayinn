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
- **Logo files (confirmed):** the supplied JPEG (`src/assets/brand/ri-logo-master.jpg`) is the master
  and stays byte-for-byte unchanged; the build checks its checksum. Responsive copies and favicons are
  generated from it by proportional scaling only: no cropping, recolouring or distortion.
  **Favicons show the complete logo at every size, including 16px.** Never crop to the monogram.
- **Typography (Latin script): Montserrat throughout.** Headings use SemiBold/Bold, body Regular,
  navigation Medium, buttons SemiBold.
- **Hindi (Devanagari):** use a compatible Devanagari companion font, chosen after visual testing
  against Montserrat. This choice is TBC.
- **Colour:** only colours sampled from the original RI logo asset, plus white. The observed
  palette is black/charcoal, champagne gold and red. **Do not invent hex values.** Sample them from
  the original file, then record them here as tokens. Every text/background pair must meet
  WCAG 2.2 AA contrast.
  - **Approved tokens:** charcoal `#2B2A28` and champagne gold `#D7B56D`, plus black `#000000` for the
    full-screen menu overlay only (owner decision, Step 2, §15). Other tokens (e.g. red)
    remain TBC (§16).
- **Imagery:** genuine, owner-approved RI photographs and videos from RI's Google Business Profile
  only. No AI-generated, stock-as-RI or otherwise fabricated hotel imagery. **Sole exception:**
  properly licensed external Varanasi photography in the Explore Varanasi section, under the
  Explore Varanasi imagery policy (§6). The full photography policy follows.

### Photography policy (confirmed)

1. **Hotel Runway Inn photographs: AI-assisted post-production and professional optimisation are
   permitted.** The aim is to make genuine hotel photographs look professionally produced while
   preserving the actual property and its features.
   - **Permitted:** exposure, white balance, colour grading, contrast, noise reduction, sharpening,
     perspective correction, straightening, cropping, careful upscaling and non-deceptive
     retouching.
   - **Prohibited:** generating or inventing facilities, furniture, views, architectural
     features, backgrounds or amenities; materially changing the appearance of rooms or venues;
     or creating a misleading impression of what guests will experience.
   - **Originals:** preserve every original, unedited RI photograph. Never overwrite, replace or
     discard the original.
   - **Derivatives:** save every AI-assisted or manually edited photograph as a separate
     derivative. Keep the original and the derivative distinguishable, with clear filenames or
     documented references.
   - These rules apply to RI-owned photographs. They do not grant permission to use any
     photograph without owner approval.
2. **External Varanasi photography:** properly licensed genuine photographs are permitted **only**
   in Explore Varanasi, under the Explore Varanasi imagery policy (§6), including its source and
   licence-record requirements. AI-generated or AI-reconstructed destination photographs remain
   prohibited.
3. **Visual references:** professional hotel photographs from other properties may be studied for
   composition, lighting, colour treatment and presentation. **Never copy their photographs or
   imply that their facilities belong to RI.**

## 3. Approved design references (confirmed)

These are for inspiration only. **Do not copy their layouts, code, copy, imagery, logos or other
assets.** RI's brand rules (§2) always apply.

| Reference | What to take from it |
|---|---|
| Casa Momo | The loading animation, and the continuous logo transition from loader to header |
| Red Dot Tours | Editorial storytelling on the homepage, and immersive scrolling |
| Hotel 6000 | The full-screen navigation, with contextual image previews |
| Story Hero (https://www.story-hero.com/) | A single, understated Google trust element inside the hero: only its restrained placement of one third-party trust line in the hero copy. It uses Trustpilot; none of its branding, rating, count or wording is used. |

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
  - **Header and logo size (confirmed):** the whole logo, never cropped.

    | Screen width | Header height | Logo height |
    |---|---|---|
    | Desktop (1024px and up) | 120px | 104px |
    | Tablet (640–1023px) | 104px | 88px |
    | Mobile (below 640px) | 88px | 72px |
- **Desktop menu:** full-screen black overlay with white typography, champagne details, and a
  contextual image preview on the right. The current page's link is underlined in champagne gold
  (`#D7B56D`, confirmed).
- **Mobile menu:** image-led, with a photograph above and subpage links below.
- **Search:** site-wide search covering rooms, restaurants, menu items, facilities and general
  information, in both English and Hindi. Search is accessible **only inside the navigation menu**.
- **404 page (confirmed):** a custom page for unknown URLs at any depth under `/hotelrunwayinn/`, with
  the standard header and menu and one clear "Go to the homepage" link (§17, URL convention).
- **Footer:** normal and understated. It holds the logo, navigation, contact details, address, Google
  Maps directions, MMT, Booking.com and legal links. **No closing booking banner or section** anywhere.

## 5. Loading, motion and media (confirmed)

- **Loader:** a charcoal (`#2B2A28`) screen with the unchanged RI logo centred; the charcoal matches
  the logo's own background so it blends seamlessly. No text, percentage or horizontal bar. A
  restrained radial champagne-gold (`#D7B56D`) indicator, secondary to the logo, reflects **actual**
  asset readiness, never a fake timer.
- The page becomes usable before the animation finishes.
- **The loading overlay must not block interaction once the page is usable.** While the logo
  transition finishes, the overlay must not intercept pointer, touch, scroll or keyboard input. It
  must not trap or steal focus, and it must not hide the page from assistive technology.
- The **same** logo element then slides from the centre to its header position. It does not fade
  out, and there is never a second copy.
- Priority images load before video. **Video never blocks usability.**
- **Autoplay video** is always muted, has a discreet pause/resume control, and respects
  `prefers-reduced-motion`. When reduced motion is set, it does not autoplay and shows a still frame.
- **Hero video control (confirmed):** bottom-right (moved from bottom-left by the owner, 2026-12-02), 44×44px, icon-only with no visible text. It shows a
  pause icon while the video plays and a play icon while it is paused. Its accessible label
  (`aria-label`) changes with the state: "Pause background video" or "Play background video". No
  tooltip (no `title` attribute), so no visible text appears.
- **Page transitions:** subtle for ordinary navigation. Cinematic transitions are only for selected
  major sections, which are TBC.
- **Scrolling:** smooth, with no forced scroll lock and no aggressive snapping.
- **Logo replay (owner, 2026-12-02):** clicking the RI logo replays the complete opening (loader, the same logo
  travelling to the header, the hero opening out) on the homepage, both from other pages and on the homepage itself.
  Ordinary navigation, including the menu's Home link, never replays it. Reduced motion gets the simplified (fade)
  version; without JavaScript the logo is an ordinary link home.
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
   otherwise the strongest exterior photograph. It contains one small Google trust element that must not
   compete with the visual: a static "View us on Google" link to the hotel's Google Business Profile, opening in
   a new tab (owner revision 2026-12-03, §15). No rating, no review count, no live data.
2. A short editorial introduction.
3. A rooms showcase: **Business Class** as the featured room (owner, 2026-12-03, §15), with a link to all three
   rooms. Supersedes the earlier "two featured rooms" direction.
4. Aqua Lounge, placed immediately after rooms.
5. Dining: Simply Benares featured prominently, Satvik Bhoj secondary.
6. Explore Varanasi with subtle parallax. Purvanchal is secondary. Travel Zone is introduced within
   this section, not as its own homepage section.
7. Normal footer.

### Explore Varanasi imagery policy (confirmed)
- **External Varanasi photography is permitted if it is properly licensed.**
- Keep a record for **every** external image, containing:
  - Source URL
  - Creator
  - Licence type
  - Attribution requirements
  - Proof of licence
- **Prioritise Hotel Runway Inn's own photography** where it is relevant.
- **Never use unlicensed images.**
- **Only genuine photographs of real places.** AI-generated and AI-reconstructed photography is
  prohibited, including commercially licensed AI stock images.
- Ordinary photographic editing, colour correction and image optimisation are permitted, provided
  they do not misrepresent the location.
- **Never imply that an external photograph depicts Hotel Runway Inn or its events.**

### Rooms & Suites
- One page with an accordion. Opening one room closes the one previously open.
- **Room areas are not published** (owner, 2026-12-03, §15): no owner-confirmed area figures exist. Never show
  length × width either. The former platform-derived ranges are kept in §15 as history only.

| Room | Maximum occupancy |
|---|---|
| Premium Economy | 2–3 guests |
| Business Class | 2–3 guests |
| Junior Family Suite | 2–3 guests |

- **Three room categories** (owner correction 2026-12-02, §15). There is no Maharaja Luxury Family Suite; it is not
  listed anywhere on the website and is never described as sold out, unavailable or coming soon.

- **No accommodation tariffs, room rates, starting prices or discounts** on the initial website.
- Occupancy, beds, amenities, breakfast and check-in/out: owner-confirmed 2026-12-03 (§15).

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
- Label both links **"Hotel Runway Inn"**, the name used on the platforms. Do not add a delivery
  disclaimer, and do not advertise or imply guaranteed delivery: simply link to the listings.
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
- ~~**Do not link Travel Zone's current website** anywhere on the RI site.~~ **Superseded 2026-12-04** (§15): link its
  owner-confirmed website.
- **No numerical claims about Travel Zone.** No years, trip counts, client numbers or similar.

### Location & Contact
- One large interactive map (never two). It must comply with §11 privacy rules.
- The airport is within walking distance. The walking distance, time and route are not published (owner, 2026-12-03, §15).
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
| Agoda (footer only, §15) | | https://www.agoda.com/hotel-runway-inn-h34475485/hotel/varanasi-in.html |
| Goibibo (footer only, §15) | | https://www.goibibo.com/hotels/runway-inn-hotel-in-varanasi-4510618858153716564/ |
| Trip.com (footer only, §15) | | https://www.trip.com/hotels/bahutara-hotel-detail-42252071/hotel-runway-inn/ |
| Hotels.com (footer only, §15) | | https://www.hotels.com/ho1353276032/hotel-runway-inn-varanasi-india/ |
| ixigo (footer only, §15) | | https://www.ixigo.com/hotels/hotel-runway-inn-in-varanasi-4850160-d |
| Bag2Bag (footer only, §15) | | https://bag2bag.in/hotels-stay/varanasi/babatpur/hotel-runway-inn |
| Trivago (footer only, §15) | | https://www.trivago.in/en-IN/oar/hotel-runway-inn-varanasi?search=100-15463148 |
| Skyscanner (footer only, §15) | | https://www.skyscanner.co.in/hotels/india/varanasi-hotels/hotel-runway-inn/ht-200633787 |
| Google Hotels (footer only, §15) | | https://www.google.com/travel/hotels/entity/ChoIiNDuwsiN55DQARoNL2cvMTFoNm03dmZqZhAB |

- **Address (Confirmed, owner 2026-12-03, §15):** 16 GHA, Lal Bahadur Shastri International Airport, Babatpur,
  Varanasi, Uttar Pradesh 221006, India (the old website's "16 GH" is a typo). The same address is used in the
  footer, on the contact page and in the structured data.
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

- Google indexing is **enabled from staging**, including while content is still being completed
  (owner-confirmed). Do not add `noindex` directives just to keep staging pages out of search engines.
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
- **2026-12-02** — **Brand and header specifications approved:** charcoal `#2B2A28` and champagne gold
  `#D7B56D` (loader background; loading indicator and active navigation underline); responsive header
  and logo sizes (§4); logo master unchanged, with copies and complete-logo favicons generated from
  it (§2).
- **2026-12-02** — **Explore Varanasi imagery policy:** properly licensed external Varanasi
  photography is permitted, with a per-image record (source URL, creator, licence type,
  attribution requirements, proof of licence). RI's own photography takes priority where relevant.
  Unlicensed images are never used, and external photographs never imply they depict RI or its
  events (§2, §6).
- **2026-12-02** — **Photography policy (§2):** AI-assisted post-production and professional
  optimisation of genuine RI photographs are permitted, provided the actual property and its
  features are preserved and nothing is invented, materially changed or misleading. External
  Varanasi photography stays limited to Explore Varanasi, licensed, genuine and non-AI (§6). Other
  hotels' photographs may be studied as visual references only, never copied or presented as RI.
- **2026-12-02** — **Photography policy, originals and derivatives (§2):** every original,
  unedited RI photograph is preserved and never overwritten, replaced or discarded. Every
  AI-assisted or manually edited photograph is saved as a separate, distinguishable derivative
  (clear filenames or documented references). These rules apply to RI-owned photographs and do not
  grant permission to use any photograph without owner approval. The restrictions on misleading
  edits and invented property features are unchanged.
- **2026-12-02** — **Dine delivery links:** the "delivery not guaranteed" disclaimer is removed and is
  not displayed anywhere. The Zomato and Swiggy links for Simply Benares stay, labelled "Hotel Runway
  Inn" as on the platforms, with no claim or implication of guaranteed delivery (§6 Dine).
- **2026-12-02** — **Staging indexing:** staging pages may be indexed by search engines, including
  while content is still being completed. No `noindex` directives are added just to keep staging out
  of search engines (§9). All rules against invented hotel facts and misleading content still apply.

- **2026-12-02** — **Production Step 1 (foundations) authorised**, on branch `claude/ri-production-build`
  from the POC at `66a38c1`. Scope: design system, self-hosted Montserrat, colour tokens for confirmed
  colours only, the Confirmed / *Verify* / TBC fact architecture with a production gate, the photography
  originals/derivatives structure, and test suites prepared for real pages. Shared website structure and
  page implementation are not part of Step 1.
- **2026-12-02** — **Step 1 review: constraints confirmed.**
  - **Staging fact indicators:** visible *Verify* and TBC indicators are acceptable on indexable staging
    pages. They must stay visible and must never be presented as verified facts. The production
    release gate continues to block unresolved facts.
  - **Location wording:** keep "Babatpur, Varanasi, India" and "the airport is within walking distance"
    as recorded (§1, §6). The exact airport distance, travel time and route stay TBC until verified
    (§16.7).
  - **Red:** not approved as a UI colour. No red interface token is introduced. The red in the logo
    itself is unaffected (§2).
  - **Steps:** Step 1 (foundations) is authorised and completed. Step 2 (shared website structure) and
    page implementation each require separate, explicit owner authorisation.
- **2026-12-02** — **Step 2 (shared website structure) authorised**, on `claude/ri-production-build` from
  the Step 1 commit `1557e10`. Owner decisions:
  - **Permanent URLs:** Home `/`, Rooms & Suites `/rooms/`, Dine `/dine/`, Aqua Lounge `/aqua-lounge/`,
    Gallery `/gallery/`, About RI `/about/`, Location & Contact `/location/`, Privacy Policy `/privacy/`,
    Cookie Policy `/cookies/`, Terms & Conditions `/terms/`. They are not to be renamed casually.
  - **Shell pages:** every menu and footer link leads to a real page, never a 404. Until its content
    exists, each shows its heading and a visible `[TBC: Page content]`. Shells are real site pages and
    stay **indexable** on staging. Placeholder status may block production builds but never adds
    `noindex` by itself; pages stay indexable once content arrives, even while facts carry visible
    *Verify*/TBC markers. Only the temporary `/sample/` test page and the 404 page are `noindex`.
  - **Book a Stay:** MakeMyTrip and Booking.com open in the same tab. Narrow screens may show "Book",
    keeping the accessible name "Book a Stay" and a 44px target.
  - **Footer contacts:** main hotel mobile, WhatsApp, both landlines and both email addresses, all from
    the fact registry. Manager Operations appears on Location & Contact only.
  - **Copyright:** omitted until the legal entity is verified (§16.2).
  - **Colours:** the menu overlay stays black as specified (§4). Use approved charcoal, gold and white.
    No red interface token and no new colour values. Unresolved treatments (such as the header scrim)
    stay clearly provisional, and the provisional-colour production gate stays.
  - **Transparent header:** on the homepage and Aqua Lounge where their full-bleed opening imagery is
    used. Other pages start with the charcoal header.
  - **Menu previews:** approved RI photographs only. Until they exist, neutral placeholder frames, never
    stock or AI-generated imagery.

- **2026-12-02** — **Step 3 (the seven website pages) authorised**, with expanded implementation autonomy
  (routine design and technical decisions, checkpoint commits and pushes to `claude/ri-production-build`; no
  merge, deployment, force-push or hosting changes). Reference hierarchy: `apple-design` primary, then
  `learn-taste`, `pick-ui-library`, `animate` with its recipes, `gestures`, `animate-expo`, UI Cheatsheet.
  Draft editorial copy is allowed when grounded in confirmed information and clearly distinguished from
  verified facts. Story Hero's URL supplied: https://www.story-hero.com/ (placement principle only; Google
  figures must be authentic and verified, otherwise left pending).

- **2026-12-02** — **Homepage refinements (owner):** (1) the RI logo replays the complete homepage opening when
  clicked, from any page, including the homepage itself (§5); ordinary navigation does not. (2) The introduction
  below the hero becomes a prominent editorial statement (about 56–76px on desktop, 36–46px on phones) with
  readable supporting copy and one purposeful "Explore the rooms" link to the featured rooms; content and draft
  labels unchanged.

- **2026-12-02** — **Hero video control moved to the bottom-right** (owner), to keep the bottom-left for the
  hotel name and its accompanying content. Same 44×44px icon-only control, same labels and behaviour, on the hero's
  16px inset; hover, focus and pressed states. This replaces "bottom-left" in §5.

- **2026-12-02** — **More booking options, footer only** (owner). MakeMyTrip and Booking.com stay the only
  primary booking options (Book a Stay and every booking call to action), unchanged. A restrained footer subsection,
  "More booking options", lists: *Booking platforms* (renamed from "Direct booking platforms" by the owner: these are third-party platforms, not direct hotel channels): Agoda, Goibibo, Trip.com, Hotels.com, ixigo, Bag2Bag;
  *Price comparison*: Trivago, Skyscanner, Google Hotels (URLs in the registry, `booking.more.*`). **Placement rule:**
  these links appear only in the global footer: never in the hero, room cards or pages, Book a Stay, any booking
  button, call to action, navigation menu or page content; no new booking section, badges or prices. They open in a
  new tab (`rel="noopener noreferrer"`, announced to screen readers); this applies to these links only, and the
  same-tab rule for the primary links (§15 Step 2) is unchanged. They are fallback options, not a guarantee of
  availability. No standalone Expedia link without a verified property listing. Each link was checked on
  2026-12-02: Trip.com, ixigo, Bag2Bag, Trivago and Google Hotels resolved to Hotel Runway Inn (Babatpur) in
  Claude's check. Agoda, Goibibo, Hotels.com and Skyscanner blocked automated checks; the owner then confirmed in a
  browser (2026-12-02) that all four are property-specific Hotel Runway Inn listings in Babatpur, Varanasi. All nine
  are Confirmed. This confirms the listing identity, not availability in every country.

- **2026-12-02** — **Maharaja Luxury Family Suite removed** (owner correction to this brief). There is currently no
  Maharaja Luxury Family Suite at Hotel Runway Inn. RI has **three** room categories: Premium Economy, Business
  Class and Junior Family Suite (category name still *Verify*). The suite is removed from the Rooms & Suites
  accordion, the homepage featured rooms, every room count ("four" → "three"), English and Hindi content, structured
  data, metadata, llms.txt and the search index, and no photograph may be associated with it. It is not described as
  sold out, temporarily unavailable or coming soon: it simply does not appear. No replacement category is invented
  and no existing category is renamed. Historical record (audit only, never published): the brief previously listed
  "Maharaja Luxury Family Suite" with an approximate area of "~431–518 sq ft" (*Verify*); the registry keeps both as
  `withdrawn` facts, which cannot be rendered in any stage. Homepage featured rooms: Business Class and Premium
  Economy, the two categories with Confirmed names (reversible default, `docs/owner-decision-register.md`).

- **2026-12-03** — **Owner content package** (`Hotel-Runway-Inn-Website-Content-FILLED1.zip`, owner decisions dated
  3 December 2026). Where it differs from earlier sections of this brief, it wins (newer owner decisions).
  - **Address:** "16 GHA, Lal Bahadur Shastri International Airport, Babatpur, Varanasi, Uttar Pradesh 221006, India"
    (owner-confirmed 16 GHA; the old official website's "16 GH" is a typo). The locality wording "Babatpur, Varanasi,
    India" is unchanged.
  - **Directions link** (owner-provided): https://maps.app.goo.gl/ChyxZyH474ueMqEE8, shown as "Get directions". *Verify*:
    open it on a device before launch and confirm it resolves to the hotel at 16 GHA.
  - **Airport:** "The airport is within walking distance." stays. No walking distance, time or route is published
    (owner); the TBC for them is removed. Airport transfers (approved wording): "Chargeable airport pickup and
    drop-off can be arranged after prior enquiry and confirmation by the hotel. Please contact the hotel to confirm
    the applicable transfer charge." Guests use the existing hotel numbers.
  - **Check-in** "2:00 PM"; "Early check-in is subject to availability." **Check-out** "12:00 PM"; "Early check-out
    is subject to availability." (Google Travel showed 11:00 AM; the owner's 12:00 PM applies.)
  - **Registered legal name:** "Hotel Runway Inn", exactly, with no suffix or legal form. A footer copyright line
    may now use it (supersedes the Step 2 "no copyright line" rule). Privacy contact: info@hotelrunwayinn.com.
  - **Rooms:** "Junior Family Suite" is the confirmed public name. All three categories: maximum occupancy
    "2–3 guests"; "King-size and queen-size beds are available. Configurations vary by room and are subject to
    availability." (no bed dimensions; never guarantee a configuration); identical amenities: "Air conditioning",
    "Free Wi-Fi", "Television", "Wardrobe", "Attached bathroom", "Hot and cold water", "Room service", "Electric
    kettle", "Daily housekeeping", "Swimming pool access". "Complimentary breakfast is not included with every room
    booking. Guests can purchase breakfast separately; the price varies." **Room areas are not published**; the
    former ranges (Premium Economy "~150–215 sq ft", Business Class "~210–240 sq ft", Junior Family Suite
    "~144–288 sq ft") are withdrawn and kept as history only. **Homepage featured room: Business Class.**
  - **Pool:** "Swimming pool access is complimentary with a room booking." "The swimming pool is open 24 hours a
    day." "No lifeguard is on duty." (must stay explicit) "There is no age restriction. Children must be accompanied
    and supervised by an adult." Non-resident access still needs prior arrangement and hotel confirmation.
  - **Restaurants:** both Simply Benares and Satvik Bhoj: "Breakfast 7:00 AM–11:00 AM", "Lunch 12:00 PM–2:00 PM",
    "Dinner from 6:30 PM", "Last order 10:00 PM"; "Open every day, including public holidays." Menus:
    `SIMPLY-BENARES-MENU-FINAL.pdf` (Simply Benares) and `VEG-MENU-FINAL-2.pdf` (Satvik Bhoj, despite its Simply
    Benares logo artwork). Prices are published exactly as printed in each outlet's own menu, never transferred
    between outlets, with each menu's tax/service-charge notes and the disclaimer: "Menu items, prices and dish
    availability are subject to change. Please contact the restaurant to confirm the latest rates, any new additions
    and the availability of dishes before ordering." Satvik Bhoj's printed restaurant ratings may be shown only as
    restaurant ratings, with "Ratings are subject to change". Room rates stay unpublished.
  - **Aqua Lounge enquiries:** form fields "Name", "Phone number", "Email address", "Event date", "Event type",
    "Number of guests", "Special requests"; "The hotel will respond to Aqua Lounge enquiries on the same day." The
    Basin form itself stays on hold (owner, 2026-12-02).
  - **Photography:** 103 owner-supplied photographs in seven categories (exterior, three rooms, both restaurants,
    Aqua Lounge); originals preserved. Exact duplicates are flagged, not deleted. No video is approved (the
    available footage is low resolution).
  - **Still open in the package:** the Google Business Profile short link check (the live rating and review
    count are no longer needed: see the Google trust element entry below); whether the site is English-only or English
    and Hindi (the package says this is undecided; Phase 2 Hindi stays gated off, so nothing changes now).
  - **Satvik Bhoj artwork and name (owner, 2026-12-03):** the Satvik Bhoj poster is approved for display exactly as
    supplied, including all text, artwork and printed phone numbers; the numbers are never links and never hotel
    contact details. The official restaurant name is "Satvik Bhoj", not "Satvik Bhojan", in every public-facing use
    (headings, navigation, copy, SEO metadata, structured data). The banner and poster stay unchanged as approved
    final artwork although they read "Satvik Bhojan".
  - **Directions link (owner, 2026-12-03):** the owner supplied the Google Maps directions link to use:
    https://www.google.com/maps/dir//CVV4%2BR6X+Hotel+Runway+Inn+Varanasi,+Lal+Bahadur+Shastri+International+Airport,+Varanasi,+16+GHA,+Babatpur,+Uttar+Pradesh+221006/@25.4445593,82.8552801,21z/data=!4m19!1m10!3m9!1s0x398fd5d72fd2041f:0xd0219c6c885ba808!2sHotel+Runway+Inn+Varanasi!5m2!4m1!1i2!8m2!3d25.4446549!4d82.8555197!16s%2Fg%2F11h6m7vfjf!4m7!1m0!1m5!1m1!1s0x398fd5d72fd2041f:0xd0219c6c885ba808!2m2!1d82.8555197!2d25.4446549?entry=ttu&g_ep=EgoyMDI2MTEzMC4wIKXMDSoASAFQAw%3D%3D
    It replaces the earlier short link (never confirmed, never published). `location.mapsDirections` is Confirmed.
  - **Homepage rooms (owner, 2026-12-03):** the separate rows for Premium Economy and Junior Family Suite are removed;
    one "View all rooms" link follows the featured Business Class.
  - **Guest facts (owner, 2026-12-03):** "Parking is available at the hotel." "Pets are not allowed." The merged menu's
    notes (tax applicable on all items; optional 5% service charge) are confirmed for the dishes added from Satvik Bhoj.
  - **Refinement round (owner, 2026-12-03, evening):** one hero photograph only (owner-supplied, shown with its
    background throughout; no fade, bloom or cutout); less motion (the curtain and scroll-linked effects stay, no
    one-time animations); lighter display type and one spacing rhythm; Satvik Bhoj's menu is no longer shown separately:
    its dishes not already on the Simply Benares menu are added to it once, at the Satvik Bhoj prices (Simply Benares
    keeps its own notes); a chef's-specials block and kitchen photographs on Dine with the whole menu retained; an FAQ
    built only from Confirmed facts; a calmer footer; a larger logo in the header bar. Facts from public listings may
    be used only where they are specific to the hotel and verifiable (none were usable this round).
  - **Hero, loader, rating and language (owner, 2026-12-03, later the same day):**
    - Hero photograph: `exterior-04-daytime-facade-aqua-lounge-signage`. No visible text over it: the location line and
      the hotel name are removed (the name stays as a visually hidden page heading). No full-photo scrim; only a soft
      shadow close around the remaining text.
    - Google element: "replace view on google with a 4.1 star icon and a g icon beside that". The owner-stated Google
      rating, 4.1, is shown as a star, the number and a G symbol, linking to the Business Profile. This supersedes
      Decision 8's "no rating" rule. Static value only: no review count, no live data, not in structured data.
    - Language: "we will not have translate feature anymore". The ENG indicator is removed; Hindi (Phase 2) is
      cancelled. The gated Phase 2 code stays inert and unpublished.
    - Loader: completely redesigned (a lifting curtain). Scroll: the page content rises over a pinned hero, like a curtain.
  - **Launch preparation (owner, 2026-12-03):**
    - Google Business Profile link: confirmed by the owner ("business profile link is already given"):
      https://maps.app.goo.gl/t9U5QwQU57xqKirn8, shown as the static "View us on Google" link.
    - Draft copy: delegated to Claude ("the draft copy is your decision now"); final wording states confirmed facts
      only. The menu-symbol note is removed (symbols shown as printed).
    - Homepage: Book a Stay stays in the header (top right); the two booking buttons in the hero are removed.
    - Legal pages: removed for now; they return after the Indian lawyer's review.
    - Domain: the site stays on its GitHub Pages address until the website is approved.
    - Colours: the charcoal, champagne and white system (approval pack Proposal 1) is approved.
    - Interactive map added: Google's keyless click-to-load embed for the hotel's name and Confirmed address.
    - Photographs: edited further for one consistent look; low-resolution photographs upscaled carefully.
    - Loading and menu animations refined (slower, smoother), informed by Casa Momo, Red Dot Tours and Hotel 6000.
  - **Booking links open in a new tab (owner, 2026-12-03):** "make book now links open in a new tab". MakeMyTrip and
    Booking.com, wherever they appear, open in a new tab (`rel="noopener noreferrer"`, announced to screen readers).
    Supersedes the Step 2 same-tab rule; the footer-only rule for the other nine platforms is unchanged.
  - **Photo post-production (owner, 2026-12-03):** "use post-production techniques used by photo editors of major hotel
    brands and make the photos look homogenous, don't modify any element". A uniform, non-deceptive grade (white
    balance, exposure, contrast, colour, noise, sharpening) is applied to the hotel photographs as separate derivative
    files; nothing in any photograph is added, removed or altered, and every original is kept unchanged. Brand artwork
    (the Satvik Bhoj banner and poster) and the logo are never graded.
  - **Google trust element (owner revision 2026-12-03, approval pack Decision 8):** no live Google ratings or
    review-count integration, and no paid service, API, subscription, third-party widget, scraping or external
    data-fetching to obtain them. The element stays, as a static, text-and-symbol link: a Google-style symbol,
    "View us on Google", a small external-link arrow; it opens the hotel's official Google Business Profile in a
    new tab. Never a numerical rating, a review count, or anything implying live data. Only the verified profile
    URL is linked; until then a clearly marked placeholder is shown. Understated, in the approved charcoal,
    champagne and white.

  - **Chef's specials (owner, 2026-12-04):** "the dishes [the] menu marks as chef's hat are chef's specials". Every
    Simply Benares dish printed with the chef's hat is presented as a chef's special on the Dine page (all of them, in
    menu order); the full menu labels the hat "Chef's special". No dish is added to or removed from that set.

  - **Explore Varanasi photograph (owner, 2026-12-03/04):** "a much broader view of multiple ghats and at the golden
    hour, more stylized"; "get it from some other site". Used: "Sunset over the Ganges ghats, Varanasi, India - October
    2014" by Rickard Törnblad, CC BY-SA 4.0 (Wikimedia Commons), with a golden-hour colour grade (ordinary editing only;
    nothing added or removed), credited with links to the source and the licence; record in
    `src/assets/photos/licences/ev-ganges-ghats-sunset-001.txt`.

  - **Travel Zone wording (owner, 2026-12-04):** "add that it is a sister brand"; the earlier sentence did not read well.
    Text under the Travel Zone heading (Home, About, FAQ): "Travel Zone is Hotel Runway Inn’s sister brand. The same owners run both, and Travel Zone was their first venture." Copy above it is unchanged.

  - **Travel Zone logo and website (owner, 2026-12-04):** "Add travel zone logo wherever u feel is right and their website
    link too", superseding the earlier no-website rule. Website confirmed by the owner: https://www.travelzonevaranasi.com/
    (its own pages list the same email, travelzonetours@gmail.com, and phone, +91 94153 02919). Shown as travelzonevaranasi.com,
    opening in a new tab, on Home (Travel Zone block), About and the FAQ. Logo: Travel Zone's own logo from that site, shown
    as a gold mask (red is not an approved UI colour), beside the Travel Zone text on Home and About.

  - **Veg / non-veg marks (owner, 2026-12-04):** "Dont add veg nonveg text add their symbols in green and red so it can
    be easily differentiated". Every dish on the Dine menu carries the printed Indian food mark (square on white: green
    dot = veg, red triangle = non-veg) instead of the words; the Veg/Non-veg group headings become the same marks; a key
    beside Chef's special names them. Colours, used for these marks only: veg green #008000 and the logo's own red
    #E31E25 (sampled from the master logo). The words remain for screen readers.

  - **Menu category symbols and a Veg only filter (owner, 2026-12-04):** "Add symbols to easily identify different
    categories ... And a only veg filter too". Each menu category has a gold line icon (Tabler Icons, MIT; licence in
    docs/licences/) on its heading and in the category bar. A "Veg only" toggle above the bar hides every non-veg dish
    (from the printed markers; nothing reclassified); the whole menu shows without JavaScript.

  - **Final pass (owner, 2026-12-04, chosen from Claude's proposals):** (1) a phone action bar fixed at the bottom on
    phones only (Call, WhatsApp, Book; Book opens the two approved channels); (2) inner-page photo covers at about 75% of
    the screen so content peeks above the fold (homepage hero stays full-screen); (3) a static scroll cue (sharp glass
    square, gold arrow, no animation) at the foot of the homepage hero. Also in this pass: page curtain 550ms down / 800ms
    up; "Plan your stay" closing band on the homepage; owner-confirmed check-in/out, pets, amenities and the Google
    profile added to the Hotel structured data.

  - **Header Book on phones (owner, 2026-12-04):** "Hide the header one". Below 640px the header shows only the logo
    and the menu button; booking is the action bar's Book. Desktop and tablets keep "Book now" in the header.

  - **Desktop menu (owner, 2026-12-04):** "Remove call, email and WhatsApp from the desktop menu; it shouldn't be
    scrollable; do not remove from mobile". From 640px the menu shows the page names and the two booking links only, and
    fits the screen without scrolling (names scale with screen height). Phones keep the contact row.

  - **Repository clean-up (owner, 2026-12-04):** "remove anything from the repo that isn't in use". Removed: the unused
    `Draft` component; four booking-site logos never shown (Agoda, Goibibo, ixigo, Skyscanner); the working documents
    `docs/redesign/`, `docs/owner-approval-pack/` (+ `.md`), `docs/step4-owner-inputs.md`, `docs/lightbox-evaluation.md`; 95 unedited
    originals not shown on the site (records kept as `archived`), three unused derivatives and two unused external photos
    (the declined Dashashwamedh photo and the unmodified copy of the ghats photo). This overrides the earlier "preserve every
    original" rule for those files. Everything is recoverable from git history at `63253d5`.

  - **3D and animation libraries (owner, 2026-12-04):** "do a full website audit for applying 3D libraries and animation;
    change the brief if you want to apply it to the existing website now; keep the hero same as before". The earlier rule
    against GSAP and other animation libraries is relaxed for two approved uses: OGL (WebGL photo hover on photo links) and
    GSAP + ScrollTrigger (3D chef's-specials carousel on Dine). Both are desktop-only, lazy-loaded, off under reduced motion
    and never on the homepage hero, which stays unchanged. Audit: `docs/motion-3d-audit.md`.

  - **Photo hover ripple removed (owner, 2026-12-04):** "remove the photo hover ripple". The OGL WebGL hover and the OGL
    dependency are gone; photo links keep their gentle CSS lean-in on hover. The 3D specials carousel stays.

  - **Phone hero video (owner, 2026-12-04):** the owner supplied the hotel's vertical promotional reel ("for mobile only";
    "yes do it"). It plays in the homepage hero below 640px, muted and looping, after the page and photograph have loaded,
    with a pause control, a soft shadow at the foot for the rating, and no autoplay under reduced motion or Save-Data.
    Desktop keeps the photograph and never requests the file. Source record: `public/media/SOURCES.md`. Open: the file is
    360×640 (soft on modern phones); a higher-resolution original would replace it under the same name. Please confirm
    every clip is at Hotel Runway Inn and the people shown agreed to appear.
  - **Dusk hero photograph (owner, 2026-12-05):** "make this the hero image for desktop". The owner's dusk edit of the
    same façade frame (`exterior-15-owner-hero-dusk`; evening sky, lit signs) replaces the daytime edit as the hero
    photograph, shown through a 2× ESRGAN derivative with no grade. Phones keep the reel over it. The daytime derivative
    was removed (git history at bcf2395); its original stays archived. The "Pool Lounge" sign is still in this edit.
    Same day: "replace the hero image with this image, there were some inconsistencies". The owner's corrected version
    (`exterior-16-owner-hero-dusk-wide`, 1920×1080) replaces it, through a 2× ESRGAN derivative; exterior-15 is archived
    (git history at f25e5af). The "Pool Lounge" sign is still in this version.
  - **Inner parallax (owner, 2026-12-08):** every content photograph slides vertically inside its frame while the page
    scrolls; the frame itself never moves or changes size. Hero and page covers: strength 0.08, no zoom; all others: 0.11
    with a 0.03 starting zoom (presets in `src/styles/tokens.css`). Excluded: the gallery and every lightbox strip or band
    (`data-parallax="off"`), the menu, contained artwork (Satvik Bhoj banner and poster), placeholders, the hero video, the
    map and photos under 200px tall. Plain JavaScript (`src/scripts/parallax.ts`): GSAP stays limited to the Dine carousel
    on desktop. It replaces the earlier CSS photo drift (frame-grow, frame-parallax, cover-drift); hover lean-ins now use
    the `scale` property so they combine with it. Off under reduced motion. Checks: CLS 0, performance unchanged.
    Same day: "increase strength by 2 to all photos that has already applied to and revert any changes made to the hero
    until the last photo change". Strengths doubled (covers 0.16, others 0.22; zooms unchanged), and the homepage hero
    has no parallax again (`Hero.astro` as at 258947f, the dusk photograph commit).
  - **Parallax on phones (owner, 2026-12-09):** choppy when the scroll direction reversed (the address bar changes
    innerHeight and fires resize). The viewport height is now cached and re-measured only when the width changes; each
    photo eases towards its target (0.18 per frame, snapping on entry) and the loop stops once everything has settled.
    No frame uses dvh. Strengths, zooms and reduced motion unchanged. GSAP is not used for the parallax, so its mobile
    settings do not apply.
  - **Lightbox fix (owner, 2026-12-09):** "changing the image displays the same image and changes the number". The
    browser kept painting the previous file until the next one had downloaded. The previous photograph is now hidden at
    once (a thin champagne loading line shows), the next one appears only when loaded and decoded, and the neighbouring
    photographs are fetched ahead so most steps are instant (`src/scripts/lightbox.ts`).
  - **Page entrance (owner, 2026-12-09):** every page opens with its headline rising word by word out of a mask (1s,
    cubic-bezier(.16,1,.3,1), first word at 0.10s, then min(70ms, 280ms / (words - 1)) apart), the intro drifting up
    (0.56s) and the opening photograph revealed from the bottom (1.2s, cubic-bezier(.76,0,.24,1), 0.51s), timed from
    200ms after the page curtain or loader veil begins to lift. Built into the shared Hero and PageIntro (and the 404).
    This supersedes the earlier "photograph shown as it is throughout" rule for the homepage hero to the extent of the
    bottom-up reveal; the homepage h1 stays visually hidden (no name over the photograph), so there are no words there.
    Never under reduced motion; never permanently hidden if the script fails (4s failsafe).
    Same day: "remove it from the homepage hero". The homepage hero photograph has no reveal again (shown as it is
    throughout, as before); the entrance plays on the inner pages and the 404.
  - **Phone hero video keeps playing (owner, 2026-12-09):** "should play automatically and shouldn't stop; even if it
    does it should automatically start playing". It restarts by itself after any stop by the browser (tab hidden and
    shown, off screen and back, back/forward, interruptions, stalls, errors; a 2s watchdog; the first touch if
    autoplay is refused, e.g. iOS Low Power Mode). The pause button stays (WCAG 2.2.2) and is the only way to keep it
    paused. Reduced motion keeps the still photograph. Save-Data: plays anyway (owner, same day: "data savers play
    video anyway").
  - **Business Class link (owner, 2026-12-09):** "it opens the rooms tab but it is already scrolled down". The homepage
    card links to `rooms/?room=business-class` (was `#business-class`): Rooms opens at the top (cover and entrance as
    usual) with the Business Class panel already open.
  - **Design, copy and UX audit (owner, 2026-12-09: "apply all"):** homepage numbered section labels (01 Welcome … 06 Your
    stay) removed; four softer lines rewritten plainly (homepage rooms lead, Aqua Lounge and Explore Varanasi leads, Aqua
    Lounge page intro); one icon line weight; long notes and dish descriptions held to the 65ch measure; insets and exact
    spacing values on tokens; 416 unused CSS declarations removed (no visual change, verified pixel for pixel); type
    checking added (`tsconfig.json`, dev dependencies `@astrojs/check` 0.9.12 and `typescript` 6.0.3, `npm run check`, part
    of `npm test`), with the errors it found fixed. Details: `docs/design-system.md`.
  - **Launch checklist answers (owner, 2026-12-09):**
    - No banquets page (the old banquet address redirects to Aqua Lounge).
    - Google rating stays 4.1 (the old site's "4.5" is not used).
    - Location: Plus Code CVV4+R6X; coordinates 25.444612, 82.855609 (decoded from the full code 7MQ4CVV4+R6X), in
      the Hotel structured data.
    - No change to the opening animation for Speed Index. Hosting: wait.
    - Legal pages: "legal pages are seen, launch them". The lawyer-reviewed text has not been supplied to the
      project; the pages return as soon as it is.
    - Analytics: "turn on analytics". The consent banner and loader are built and stay off until the GA4 and Clarity
      IDs are supplied and the reviewed Privacy and Cookie Policies are published (brief §11).
    - Trust items (awards, press, testimonials): later. Direct-booking perk and "best for" room lines: remind later.

## 16. Unresolved items (TBC)

1. ~~Architecture/technology stack.~~ **Resolved 2026-12-02:** Astro static site (§15). Still to
   be tested: Pagefind's Hindi quality and native popover/dialog accessibility with real screen readers.
   Gallery lightbox: compared in Chromium and the native dialog adopted (`docs/lightbox-evaluation.md` (removed 2026-12-04; in git history at 63253d5)).
2. ~~Registered legal entity.~~ **Resolved 2026-12-03:** "Hotel Runway Inn" (§15). Data fiduciary wording for the lawyer.
3. **Production domain** and the redirect method for production migration. The GitHub Pages
   build method is resolved: GitHub Actions (§15).
4. **Devanagari companion font** (Phase 2). Chosen after visual testing.
5. **Remaining colour tokens.** Charcoal `#2B2A28` and champagne gold `#D7B56D` are approved (§2), as is
   black `#000000` for the menu overlay only.
   Red and any other tokens are still to be confirmed, ideally from a vector original of the logo.
6. ~~Junior Family Suite category name.~~ **Resolved 2026-12-03** (§15).
7. ~~Airport walking distance and route.~~ **Resolved 2026-12-03:** not published (§15).
8. ~~Simply Benares hours.~~ **Resolved 2026-12-03** (§15).
9. ~~Google rating and review count.~~ **Superseded 2026-12-03:** no rating or count is shown (§15). Open: the
   verified Google Business Profile URL for the static "View us on Google" link.
10. **Approved media set** from the Google Business Profile, and whether the hero footage is good
    enough for a cinematic sequence.
11. **Which major sections get cinematic transitions.**
12. ~~Menu source files.~~ **Received 2026-12-03** (§15).
13. ~~Street address.~~ **Resolved 2026-12-03:** 16 GHA (§15). Directions link to be checked on a device.
14. **Legal page content and the Indian lawyer's review.**
15. ~~Room occupancy and bed configurations.~~ **Resolved 2026-12-03** (§15).
16. ~~Room amenities and inclusions.~~ **Resolved 2026-12-03** (§15).
17. ~~Check-in and check-out times.~~ **Resolved 2026-12-03** (§15).
18. ~~Aqua Lounge enquiry form fields and response time.~~ **Resolved 2026-12-03** (§15); the form is on hold.
19. **Phase 2 Hindi timing**, and who translates and approves the Hindi content.
20. ~~Explore Varanasi imagery source and licensing.~~ **Resolved 2026-12-02:** properly licensed
    external photography permitted, under the Explore Varanasi imagery policy (§6, §15).

## 17. Technical POC validation

The proof of concept is on branch `claude/ri-astro-poc`. It uses the real RI logo; all other
content is placeholder.

| Suite | English-only (Phase 1) | Hindi enabled (Phase 2) |
|---|---|---|
| Prototype checks (`npm run test:poc`) | 86/86, on two runs | 100/100 |
| Quality and accessibility (`npm run test:qa`) | 64/64, on two runs | 78/78 |

- **Covered:** responsive layout (320px–1920px, including landscape phone and tablet), keyboard
  navigation and focus, reduced motion, loader fallbacks (JavaScript disabled or delayed, slow CPU,
  failed or stalled animation, loader script failure), menu fallbacks for older browsers (emulated in
  Chromium), the custom 404 page, the URL convention, and GitHub Pages paths under `/hotelrunwayinn/`.
- **Fixed and covered by regression tests:** the loader could stay on screen if animation failed or
  stalled (now an automatic static fallback with a 6-second ceiling); on landscape phones the menu
  preview pushed every link out of view (preview height now capped); without JavaScript, or where the
  scripts cannot run, the menu button did nothing in browsers without `command` support (now layered
  fallbacks, see Browser support).
- **Tested:** Chromium only, on desktop and emulated phones and tablets.
- **Outstanding (untested):**
  - Firefox and Safari/WebKit.
  - Real devices (iPhone, Android, iPad).
  - Real screen-reader testing (VoiceOver, TalkBack, NVDA), including the native menu dialog and
    the Phase 2 language dropdown. Keyboard behaviour passed in Chromium; screen-reader behaviour is
    unverified.
  - Live GitHub Pages routing (see URL convention below).
- **Still to decide before production:** real content (§16), the Devanagari font, colour tokens beyond
  charcoal, gold and white (the page background, text greys, menu overlay, lines and scrims still use the
  prototype values, kept as named provisional tokens; a production build fails while they are in use), and
  the gallery lightbox was decided in Step 4 (native dialog; `docs/lightbox-evaluation.md` (removed 2026-12-04; in git history at 63253d5)). Montserrat is now
  self-hosted (Step 1).

### Browser support (from MDN browser-compat-data 8.1.11; only Chromium actually tested)

| Feature | Chrome | Firefox | Safari / iOS | Without it |
|---|---|---|---|---|
| Built JavaScript (Vite baseline target) | 111 | 114 | 16.4 | Inline safety net opens the menu via `#site-nav`; loader clears itself |
| `<dialog>` `showModal()` | 37 | 98 | 15.4 | Menu shown as a non-modal full-screen layer; Escape still closes it |
| Button `command` / `commandfor` | 135 | 144 | 26.2 | Script opens the menu instead; without JavaScript a link opens it (`:target`) |
| Popover API (Phase 2 language menu) | 114 | 125 | 17 | ENG / हिन्दी links shown inline in the header (CSS fallback, not yet tested in a real older browser) |
| `<details name>` exclusive accordion | 120 | 130 | 17.2 | Script closes the other items |
| `svh` units | 108 | 101 | 15.4 | `vh` fallback |
| `@starting-style`, `transition-behavior` | 117 | 129 | 17.4–17.5 | Menu appears without the fade |
| Cross-document view transitions | 126 | 162 | 18.2 | Normal page loads |

**Full experience:** Chrome 135, Firefox 144 and Safari 26.2 or later. **Fully usable**, with the
fallbacks above: Chrome 111, Firefox 114 and Safari 16.4 or later. **Without JavaScript:** content,
menu (link fallback), accordion and the 404 page all work; search is hidden.

### URL convention

- Every internal link is base-absolute with a trailing slash (`/hotelrunwayinn/…/`). No relative links.
- Canonical and `hreflang` URLs are absolute: `https://omc26.github.io/hotelrunwayinn/…/`.
- Custom `404.html` for unknown URLs at any depth, with a link to the homepage. It has no loader, no
  canonical and is excluded from search.
- **Needs the live Pages deployment to confirm:** that GitHub serves the custom 404 for the project
  path, that `/hotelrunwayinn/sample` (no slash) redirects to `/sample/`, and the final canonical
  host once the production domain is chosen (§16).
- **Hindi search trade-off:** Pagefind runs with `exactDiacritics` enabled. Without it, Hindi vowel
  signs are ignored and searches over-match (for example, "सैर" also matched "सारी"). With it,
  results are precise, but inflected forms no longer match: "पुस्तकें" does not find "पुस्तकों".
  This must be reviewed with real Hindi content in Phase 2.
